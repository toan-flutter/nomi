const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const pool = require('../config/database');
const AppError = require('../errors/AppError');

const userModel = require('../models/userModel');
const otpModel = require('../models/otpModel');
const refreshTokenModel = require('../models/refreshTokenModel');

const {
    generateOtp,
    hashOtp,
    compareOtp,
} = require('../utils/generateOtp');

const {
    generateAccessToken,
    generateRefreshToken,
    hashToken,
    getRefreshTokenExpiry,
} = require('../utils/tokenUtils');

const emailService = require('./emailService');

const OTP_PURPOSE = 'EMAIL_VERIFICATION';
const OTP_EXPIRY_MS = 5 * 60 * 1000;
const OTP_COOLDOWN_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

const getRemainingCooldown = (lastSentAt) => {
    const elapsed = Date.now() - new Date(lastSentAt).getTime();

    return Math.max(0, OTP_COOLDOWN_MS - elapsed);
};

// Register
const register = async ({ username, email, password }) => {
    const passwordHash = await bcrypt.hash(password, 12);

    const otp = generateOtp();
    const otpHash = hashOtp(otp);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MS);

    const client = await pool.connect();
    let transactionOpen = false;
    let user;

    try {
        await client.query('BEGIN');
        transactionOpen = true;

        const existingUser = await userModel.findUserByEmail(email, client);

        if (existingUser) {
            throw new AppError('Email is already registered.', 409);
        }

        user = await userModel.createUser(
            username,
            email,
            passwordHash,
            client
        );

        await otpModel.createOrReplaceOtp(
            user.id,
            OTP_PURPOSE,
            otpHash,
            expiresAt,
            client
        );

        await client.query('COMMIT');
        transactionOpen = false;
    } catch (error) {
        if (transactionOpen) {
            await client.query('ROLLBACK').catch(() => {});
        }

        throw error;
    } finally {
        client.release();
    }

    try {
        await emailService.sendVerificationOtp(email, otp);
    } catch (error) {
        console.error('Failed to send verification email:', error);

        throw new AppError(
            'Account created, but email could not be sent. Please request a new OTP.',
            503
        );
    }

    return {
        message: 'Registration successful. Please verify your email.',
    };
};

// Verify email
const verifyEmail = async ({ email, otp }) => {
    const client = await pool.connect();
    let transactionOpen = false;

    try {
        await client.query('BEGIN');
        transactionOpen = true;

        const user = await userModel.findUserByEmailForUpdate(
            email,
            client
        );

        if (!user) {
            throw new AppError('Invalid email or OTP.', 400);
        }

        if (user.is_email_verified) {
            throw new AppError('Email is already verified.', 409);
        }

        const savedOtp = await otpModel.findOtpByUserIdForUpdate(
            user.id,
            OTP_PURPOSE,
            client
        );

        if (!savedOtp || new Date(savedOtp.expires_at) <= new Date()) {
            throw new AppError('OTP is invalid or expired.', 400);
        }

        if (savedOtp.attempts >= MAX_OTP_ATTEMPTS) {
            throw new AppError(
                'Too many incorrect attempts. Request a new OTP.',
                429
            );
        }

        if (!compareOtp(otp, savedOtp.otp_hash)) {
            await otpModel.incrementAttempts(
                user.id,
                OTP_PURPOSE,
                client
            );

            await client.query('COMMIT');
            transactionOpen = false;

            throw new AppError('OTP is incorrect.', 400);
        }

        await userModel.verifyUserEmail(user.id, client);

        await otpModel.deleteOtp(
            user.id,
            OTP_PURPOSE,
            client
        );

        await client.query('COMMIT');
        transactionOpen = false;

        return {
            message: 'Email verified successfully.',
        };
    } catch (error) {
        if (transactionOpen) {
            await client.query('ROLLBACK').catch(() => {});
        }

        throw error;
    } finally {
        client.release();
    }
};

// Resend verification OTP
const resendOtp = async ({ email }) => {
    const client = await pool.connect();
    let transactionOpen = false;

    let otp;
    let userEmail;

    try {
        await client.query('BEGIN');
        transactionOpen = true;

        const user = await userModel.findUserByEmailForUpdate(
            email,
            client
        );

        if (!user) {
            throw new AppError('Account not found.', 404);
        }

        if (user.is_email_verified) {
            throw new AppError('Email is already verified.', 409);
        }

        const savedOtp = await otpModel.findOtpByUserIdForUpdate(
            user.id,
            OTP_PURPOSE,
            client
        );

        if (savedOtp) {
            const remaining = getRemainingCooldown(
                savedOtp.last_sent_at
            );

            if (remaining > 0) {
                const seconds = Math.ceil(remaining / 1000);

                throw new AppError(
                    `Please wait ${seconds} seconds before requesting another OTP.`,
                    429
                );
            }
        }

        otp = generateOtp();
        userEmail = user.email;

        await otpModel.createOrReplaceOtp(
            user.id,
            OTP_PURPOSE,
            hashOtp(otp),
            new Date(Date.now() + OTP_EXPIRY_MS),
            client
        );

        await client.query('COMMIT');
        transactionOpen = false;
    } catch (error) {
        if (transactionOpen) {
            await client.query('ROLLBACK').catch(() => {});
        }

        throw error;
    } finally {
        client.release();
    }

    try {
        await emailService.sendVerificationOtp(userEmail, otp);
    } catch (error) {
        console.error('Failed to resend verification OTP:', error);

        throw new AppError(
            'OTP was generated, but email delivery failed. Please try again after the cooldown.',
            503
        );
    }

    return {
        message: 'A new OTP has been sent.',
    };
};

// Login
const login = async ({ email, password }) => {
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

    const familyId = crypto.randomUUID();

    await refreshTokenModel.createRefreshToken(
        user.id,
        familyId,
        hashToken(refreshToken),
        getRefreshTokenExpiry()
    );

    return {
        user: {
            id: user.id,
            username: user.username,
            email: user.email,
        },
        accessToken,
        refreshToken,
    };
};

// Refresh access token and rotate refresh token
const refreshAccessToken = async ({ refreshToken }) => {
    const oldHash = hashToken(refreshToken);

    const client = await pool.connect();
    let transactionOpen = false;

    try {
        await client.query('BEGIN');
        transactionOpen = true;

        const savedToken = await refreshTokenModel.findByHashForUpdate(
            oldHash,
            client
        );

        if (!savedToken) {
            throw new AppError('Invalid refresh token.', 401);
        }

        if (savedToken.revoked_at) {
            await refreshTokenModel.revokeFamily(
                savedToken.family_id,
                client
            );

            await client.query('COMMIT');
            transactionOpen = false;

            throw new AppError(
                'Refresh token reuse detected. Please log in again.',
                401
            );
        }

        if (new Date(savedToken.expires_at) <= new Date()) {
            await refreshTokenModel.revokeToken(
                oldHash,
                null,
                client
            );

            await client.query('COMMIT');
            transactionOpen = false;

            throw new AppError(
                'Refresh token has expired. Please log in again.',
                401
            );
        }

        const newRefreshToken = generateRefreshToken();
        const newHash = hashToken(newRefreshToken);

        await refreshTokenModel.revokeToken(
            oldHash,
            newHash,
            client
        );

        await refreshTokenModel.createRefreshToken(
            savedToken.user_id,
            savedToken.family_id,
            newHash,
            getRefreshTokenExpiry(),
            client
        );

        await client.query('COMMIT');
        transactionOpen = false;

        return {
            accessToken: generateAccessToken(savedToken.user_id),
            refreshToken: newRefreshToken,
        };
    } catch (error) {
        if (transactionOpen) {
            await client.query('ROLLBACK').catch(() => {});
        }

        throw error;
    } finally {
        client.release();
    }
};

// Logout
const logout = async ({ refreshToken }) => {
    await refreshTokenModel.revokeToken(
        hashToken(refreshToken)
    );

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

    return user;
};

module.exports = {
    register,
    verifyEmail,
    resendOtp,
    login,
    refreshAccessToken,
    logout,
    getCurrentUser,
};