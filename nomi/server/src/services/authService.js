const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const pool = require('../config/database');

const AppError = require('../errors/AppError');

const userModel = require('../models/userModel');
const otpModel = require('../models/emailVerificationOtpModel');
const refreshTokenModel = require('../models/refreshTokenModel');

const emailService = require('./emailService');

const {
  generateOtp,
  hashOtp,
} = require('../utils/generateOtp');


// Generate a new access token.
const generateAccessToken = (userId) => {
  return jwt.sign(
    {
      sub: userId,
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '1h',
    }
  );
};


// Hash refresh token before storing it.
const hashRefreshToken = (token) => {
  return crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');
};


// Generate a new refresh token.
const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString('hex');
};


// Register
const registerUser = async ({ username, email, password }) => {
  const existingUser = await userModel.findUserByEmail(email);

  if (existingUser) {
    throw new AppError('Email is already registered.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const otp = generateOtp();
  const otpHash = hashOtp(otp);

  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  const client = await pool.connect();

  let user;

  try {
    await client.query('BEGIN');

    user = await userModel.createUser(
      username,
      email,
      passwordHash,
      client
    );

    await otpModel.createOrReplaceOtp(
      user.id,
      otpHash,
      expiresAt,
      client
    );

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');

    if (error.code === '23505') {
      throw new AppError('Email is already registered.', 409);
    }

    throw error;
  } finally {
    client.release();
  }

  // Send OTP after the database transaction succeeds.
  try {
    await emailService.sendVerificationOtp(user.email, otp);
  } catch (error) {
    throw new AppError(
      'Account created, but OTP email could not be sent. Please request a new OTP.',
      503
    );
  }

  return {
    message: 'Account created. Please check your email for the verification code.',
  };
};


// Verify email
const verifyEmail = async ({ email, otp }) => {
  const client = await pool.connect();

  let resultError = null;

  try {
    await client.query('BEGIN');

    const user = await userModel.findUserByEmailForUpdate(
      email,
      client
    );

    if (!user) {
      throw new AppError('Account not found.', 404);
    }

    if (user.is_email_verified) {
      throw new AppError('Email has already been verified.', 400);
    }

    const otpRecord = await otpModel.findOtpByUserIdForUpdate(
      user.id,
      client
    );

    if (!otpRecord) {
      throw new AppError('Verification code not found. Please request a new one.', 400);
    }

    if (new Date(otpRecord.expires_at).getTime() <= Date.now()) {
      await otpModel.deleteOtp(user.id, client);

      resultError = new AppError(
        'Verification code has expired. Please request a new one.',
        400
      );
    } else if (otpRecord.attempts >= 5) {
      await otpModel.deleteOtp(user.id, client);

      resultError = new AppError(
        'Too many incorrect attempts. Please request a new code.',
        429
      );
    } else {
      const submittedOtpHash = hashOtp(otp);

      const isOtpValid = crypto.timingSafeEqual(
        Buffer.from(submittedOtpHash, 'hex'),
        Buffer.from(otpRecord.otp_hash, 'hex')
      );

      if (!isOtpValid) {
        const updatedOtp = await otpModel.incrementAttempts(
          user.id,
          client
        );

        if (!updatedOtp || updatedOtp.attempts >= 5) {
          await otpModel.deleteOtp(user.id, client);

          resultError = new AppError(
            'Too many incorrect attempts. Please request a new code.',
            429
          );
        } else {
          resultError = new AppError(
            'Invalid verification code.',
            400
          );
        }
      } else {
        await userModel.verifyUserEmail(user.id, client);

        await otpModel.deleteOtp(user.id, client);
      }
    }

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }

  if (resultError) {
    throw resultError;
  }

  return {
    message: 'Email verified successfully.',
  };
};


// Resend OTP
const resendOtp = async ({ email }) => {
  const client = await pool.connect();

  let user;
  let otp;

  try {
    await client.query('BEGIN');

    user = await userModel.findUserByEmailForUpdate(
      email,
      client
    );

    if (!user) {
      throw new AppError('Account not found.', 404);
    }

    if (user.is_email_verified) {
      throw new AppError('Email has already been verified.', 400);
    }

    const existingOtp = await otpModel.findOtpByUserIdForUpdate(
      user.id,
      client
    );

    if (existingOtp) {
      const lastSentAt = new Date(existingOtp.last_sent_at).getTime();
      const elapsedSeconds = (Date.now() - lastSentAt) / 1000;

      if (elapsedSeconds < 60) {
        const remainingSeconds = Math.ceil(60 - elapsedSeconds);

        throw new AppError(
          `Please wait ${remainingSeconds} seconds before requesting another code.`,
          429
        );
      }
    }

    otp = generateOtp();

    const otpHash = hashOtp(otp);

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await otpModel.createOrReplaceOtp(
      user.id,
      otpHash,
      expiresAt,
      client
    );

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }

  try {
    await emailService.sendVerificationOtp(user.email, otp);
  } catch (error) {
    throw new AppError(
      'Could not send verification email. Please try again later.',
      503
    );
  }

  return {
    message: 'A new verification code has been sent to your email.',
  };
};


// Login
const loginUser = async ({ email, password }) => {
  const user = await userModel.findUserByEmail(email);

  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password_hash
  );

  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.is_email_verified) {
    throw new AppError('Please verify your email before logging in.', 403);
  }

  const refreshToken = generateRefreshToken();

  const refreshTokenHash = hashRefreshToken(refreshToken);

  const refreshTokenDays = Number(
    process.env.JWT_REFRESH_EXPIRES_DAYS || 7
  );

  if (
    !Number.isInteger(refreshTokenDays) ||
    refreshTokenDays <= 0
  ) {
    throw new Error('JWT_REFRESH_EXPIRES_DAYS must be a positive integer.');
  }

  const refreshTokenExpiresAt = new Date(
    Date.now() + refreshTokenDays * 24 * 60 * 60 * 1000
  );

  await refreshTokenModel.createRefreshToken(
    user.id,
    refreshTokenHash,
    refreshTokenExpiresAt
  );

  const accessToken = generateAccessToken(user.id);

  return {
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      isEmailVerified: user.is_email_verified,
    },
    accessToken,
    refreshToken,
  };
};


// Refresh access token
const refreshAccessToken = async ({ refreshToken }) => {
  const refreshTokenHash = hashRefreshToken(refreshToken);

  const storedToken = await refreshTokenModel.findActiveRefreshToken(
    refreshTokenHash
  );

  if (!storedToken) {
    throw new AppError('Invalid or expired refresh token.', 401);
  }

  const accessToken = generateAccessToken(storedToken.user_id);

  return {
    accessToken,
  };
};


// Logout
const logoutUser = async ({ refreshToken }) => {
  const refreshTokenHash = hashRefreshToken(refreshToken);

  await refreshTokenModel.revokeRefreshToken(refreshTokenHash);

  return {
    message: 'Logged out successfully.',
  };
};


// Get current user
const getCurrentUser = async (userId) => {
  const user = await userModel.findUserById(userId);

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    isEmailVerified: user.is_email_verified,
    createdAt: user.created_at,
  };
};

module.exports = {
  registerUser,
  verifyEmail,
  resendOtp,
  loginUser,
  refreshAccessToken,
  logoutUser,
  getCurrentUser,
};
