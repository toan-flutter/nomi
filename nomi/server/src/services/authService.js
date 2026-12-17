const bcrypt = require('bcrypt');

const pool = require('../config/database');
const AppError = require('../errors/AppError');

const userModel = require('../models/userModel');
const emailVerificationOtpModel = require('../models/emailVerificationOtpModel');

const generateOtp = require('../utils/generateOtp');
const emailService = require('./emailService');

// Handle the main registration business logic.
const registerUser = async (username, email, password) => {
    // Check whether the email already exists.
    const existingUser = await userModel.findUserByEmail(email);

    if (existingUser) {
        throw new AppError('Email already exists.', 409);
    }

    // Hash the password before saving it.
    const passwordHash = await bcrypt.hash(password, 10);

    const client = await pool.connect();

    let transactionStarted = false;

    try {
        await client.query('BEGIN');
        transactionStarted = true;

        // Create a new user.
        const user = await userModel.createUser(
            client,
            username,
            email,
            passwordHash
        );

        // Generate a six-digit OTP.
        const otp = generateOtp();

        // Hash the OTP before saving it.
        const otpHash = await bcrypt.hash(otp, 10);

        // Save the OTP to the database.
        await emailVerificationOtpModel.createOtp(
            client,
            user.id,
            otpHash
        );

        // Send the OTP to the user's email.
        await emailService.sendVerificationOtp(email, otp);

        await client.query('COMMIT');
        transactionStarted = false;

        return {
            message: 'Registration successful. Please verify your email.',
            user,
        };
    } catch (error) {
        if (transactionStarted) {
            await client.query('ROLLBACK');
        }

        // Handle duplicate email errors.
        if (
            error.code === '23505' &&
            error.constraint?.includes('email')
        ) {
            throw new AppError('Email already exists.', 409);
        }

        throw error;
    } finally {
        client.release();
    }
};

module.exports = {
    registerUser,
};
