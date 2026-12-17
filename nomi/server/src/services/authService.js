const bcrypt = require('bcrypt');

const pool = require('../config/database');
const AppError = require('../errors/AppError');

const userModel = require('../models/userModel');
const otpModel = require('../models/emailVerificationOtpModel');

const emailService = require('./emailService');
const generateOtp = require('../utils/generateOtp');

const BCRYPT_ROUNDS = 12;

const OTP_RESEND_COOLDOWN = 60;
const OTP_MAX_ATTEMPTS = 5;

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
  // Check existing account.
  const existingUser = await userModel.findUserByEmail(email);

  if (existingUser) {
    throw new AppError('Email is already registered.', 409);
  }

  // Hash password.
  const passwordHash = await bcrypt.hash(
    password,
    BCRYPT_ROUNDS
  );

  // Generate and hash OTP.
  const otp = generateOtp();

  const otpHash = await bcrypt.hash(
    otp,
    BCRYPT_ROUNDS
  );

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // Create user.
    const user = await userModel.createUser(client, {
      username,
      email,
      passwordHash,
    });

    // Save OTP.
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

  // Send OTP after transaction.
  await sendOtpEmail(email, otp);
};

// VERIFY EMAIL
const verifyEmail = async ({ email, otp }) => {
  const client = await pool.connect();

  let committed = false;

  try {
    await client.query('BEGIN');

    // Find and lock user.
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

    // Find and lock OTP.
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

    // Check OTP expiration.
    if (new Date(savedOtp.expires_at).getTime() <= Date.now()) {
      await otpModel.deleteOtp(client, user.id);

      await client.query('COMMIT');
      committed = true;

      throw new AppError(
        'OTP has expired. Please request a new OTP.',
        400
      );
    }

    // Check maximum attempts.
    if (savedOtp.attempts >= OTP_MAX_ATTEMPTS) {
      throw new AppError(
        'Maximum OTP attempts reached. Please request a new OTP.',
        429
      );
    }

    // Compare OTP.
    const isValid = await bcrypt.compare(
      otp,
      savedOtp.otp_hash
    );

    if (!isValid) {
      const updatedOtp = await otpModel.incrementAttempts(
        client,
        user.id
      );

      // Save incorrect attempt.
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

    // Verify email.
    await userModel.verifyUserEmail(client, user.id);

    // Delete used OTP.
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

    // Find and lock user.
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

    // Find and lock current OTP.
    const savedOtp = await otpModel.findOtpByUserIdForUpdate(
      client,
      user.id
    );

    // Check resend cooldown.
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

    // Generate new OTP.
    otp = generateOtp();

    const otpHash = await bcrypt.hash(
      otp,
      BCRYPT_ROUNDS
    );

    // Replace old OTP or create a new record.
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

  // Send new OTP after transaction.
  await sendOtpEmail(email, otp);
};

module.exports = {
  registerUser,
  verifyEmail,
  resendOtp,
};
