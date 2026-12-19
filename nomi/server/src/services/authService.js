const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const pool = require('../config/database');
const AppError = require('../errors/AppError');

const userModel = require('../models/userModel');
const otpModel = require('../models/emailVerificationOtpModel');
const refreshTokenModel = require('../models/refreshTokenModel');

const emailService = require('./emailService');
const generateOtp = require('../utils/generateOtp');

const BCRYPT_ROUNDS = 12;

const OTP_RESEND_COOLDOWN = 60;
const OTP_MAX_ATTEMPTS = 5;

const ACCESS_TOKEN_EXPIRES_IN = '1h';
const REFRESH_TOKEN_EXPIRES_DAYS = Number(
  process.env.REFRESH_TOKEN_EXPIRES_DAYS || 7
);

// Get JWT secret.
const getJwtSecret = () => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured.');
  }

  return process.env.JWT_SECRET;
};

// Generate access token.
const generateAccessToken = (userId) => {
  return jwt.sign(
    {},
    getJwtSecret(),
    {
      subject: userId,
      expiresIn: ACCESS_TOKEN_EXPIRES_IN,
    }
  );
};

// Generate refresh token.
const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString('hex');
};

// Hash refresh token.
const hashRefreshToken = (refreshToken) => {
  return crypto
    .createHash('sha256')
    .update(refreshToken)
    .digest('hex');
};

// Calculate refresh token expiration.
const getRefreshTokenExpiration = () => {
  if (
    !Number.isInteger(REFRESH_TOKEN_EXPIRES_DAYS) ||
    REFRESH_TOKEN_EXPIRES_DAYS <= 0
  ) {
    throw new Error('Invalid REFRESH_TOKEN_EXPIRES_DAYS configuration.');
  }

  return new Date(
    Date.now() +
    REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000
  );
};

// Send OTP email.
const sendOtpEmail = async (email, otp) => {
  try {
    await emailService.sendVerificationOtp(email, otp);
  } catch (error) {
    console.error('Failed to send OTP email:', error);

    throw new AppError(
      'Unable to send verification email. Please try again later.',
      503
    );
  }
};

// REGISTER
const registerUser = async ({ username, email, password }) => {
  const existingUser = await userModel.findUserByEmail(email);

  if (existingUser) {
    throw new AppError('Email is already registered.', 409);
  }

  const passwordHash = await bcrypt.hash(
    password,
    BCRYPT_ROUNDS
  );

  const otp = generateOtp();

  const otpHash = await bcrypt.hash(
    otp,
    BCRYPT_ROUNDS
  );

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const user = await userModel.createUser(client, {
      username,
      email,
      passwordHash,
    });

    await otpModel.createOtp(client, {
      userId: user.id,
      otpHash,
    });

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

  await sendOtpEmail(email, otp);
};

// VERIFY EMAIL
const verifyEmail = async ({ email, otp }) => {
  const client = await pool.connect();

  let committed = false;

  try {
    await client.query('BEGIN');

    const user = await userModel.findUserByEmailForUpdate(
      client,
      email
    );

    if (!user) {
      throw new AppError('Account not found.', 404);
    }

    if (user.is_email_verified) {
      throw new AppError(
        'Email has already been verified.',
        409
      );
    }

    const savedOtp = await otpModel.findOtpByUserIdForUpdate(
      client,
      user.id
    );

    if (!savedOtp) {
      throw new AppError(
        'OTP not found. Please request a new OTP.',
        400
      );
    }

    if (new Date(savedOtp.expires_at).getTime() <= Date.now()) {
      await otpModel.deleteOtp(client, user.id);

      await client.query('COMMIT');
      committed = true;

      throw new AppError(
        'OTP has expired. Please request a new OTP.',
        400
      );
    }

    if (savedOtp.attempts >= OTP_MAX_ATTEMPTS) {
      throw new AppError(
        'Maximum OTP attempts reached. Please request a new OTP.',
        429
      );
    }

    const isValid = await bcrypt.compare(
      otp,
      savedOtp.otp_hash
    );

    if (!isValid) {
      const updatedOtp = await otpModel.incrementAttempts(
        client,
        user.id
      );

      await client.query('COMMIT');
      committed = true;

      if (updatedOtp.attempts >= OTP_MAX_ATTEMPTS) {
        throw new AppError(
          'Maximum OTP attempts reached. Please request a new OTP.',
          429
        );
      }

      throw new AppError(
        `Incorrect OTP. ${OTP_MAX_ATTEMPTS - updatedOtp.attempts} attempt(s) remaining.`,
        400
      );
    }

    await userModel.verifyUserEmail(client, user.id);

    await otpModel.deleteOtp(client, user.id);

    await client.query('COMMIT');
    committed = true;
  } catch (error) {
    if (!committed) {
      await client.query('ROLLBACK');
    }

    throw error;
  } finally {
    client.release();
  }
};

// RESEND OTP
const resendOtp = async ({ email }) => {
  const client = await pool.connect();

  let committed = false;
  let otp;

  try {
    await client.query('BEGIN');

    const user = await userModel.findUserByEmailForUpdate(
      client,
      email
    );

    if (!user) {
      throw new AppError('Account not found.', 404);
    }

    if (user.is_email_verified) {
      throw new AppError(
        'Email has already been verified.',
        409
      );
    }

    const savedOtp = await otpModel.findOtpByUserIdForUpdate(
      client,
      user.id
    );

    if (savedOtp) {
      const elapsedSeconds =
        (Date.now() - new Date(savedOtp.last_sent_at).getTime()) / 1000;

      if (elapsedSeconds < OTP_RESEND_COOLDOWN) {
        const remainingSeconds = Math.ceil(
          OTP_RESEND_COOLDOWN - elapsedSeconds
        );

        throw new AppError(
          `Please wait ${remainingSeconds} seconds before requesting another OTP.`,
          429
        );
      }
    }

    otp = generateOtp();

    const otpHash = await bcrypt.hash(
      otp,
      BCRYPT_ROUNDS
    );

    if (savedOtp) {
      await otpModel.replaceOtp(client, {
        userId: user.id,
        otpHash,
      });
    } else {
      await otpModel.createOtp(client, {
        userId: user.id,
        otpHash,
      });
    }

    await client.query('COMMIT');
    committed = true;
  } catch (error) {
    if (!committed) {
      await client.query('ROLLBACK');
    }

    throw error;
  } finally {
    client.release();
  }

  await sendOtpEmail(email, otp);
};

// LOGIN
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
    throw new AppError(
      'Please verify your email before logging in.',
      403
    );
  }

  const accessToken = generateAccessToken(user.id);
  const refreshToken = generateRefreshToken();

  const tokenHash = hashRefreshToken(refreshToken);
  const expiresAt = getRefreshTokenExpiration();

  await refreshTokenModel.createRefreshToken({
    userId: user.id,
    tokenHash,
    expiresAt,
  });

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

// REFRESH ACCESS TOKEN
const refreshAccessToken = async ({ refreshToken }) => {
  const tokenHash = hashRefreshToken(refreshToken);

  const savedToken =
    await refreshTokenModel.findActiveRefreshToken(tokenHash);

  if (!savedToken) {
    throw new AppError(
      'Invalid or expired refresh token.',
      401
    );
  }

  const accessToken = generateAccessToken(savedToken.user_id);

  return {
    accessToken,
  };
};

// LOGOUT
const logoutUser = async ({ refreshToken }) => {
  const tokenHash = hashRefreshToken(refreshToken);

  await refreshTokenModel.revokeRefreshToken(tokenHash);
};

module.exports = {
  registerUser,
  verifyEmail,
  resendOtp,
  loginUser,
  refreshAccessToken,
  logoutUser,
};