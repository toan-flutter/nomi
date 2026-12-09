const bcrypt = require('bcrypt');

const userModel = require('../models/userModel');
const AppError = require('../errors/AppError');

// Handle the main registration business logic.
const registerUser = async (username, email, password) => {
    // Check whether the email already exists.
    const existingUser = await userModel.findUserByEmail(email);

    if (existingUser) {
        throw new AppError('Email already exists.', 409);
    }

    // Hash the password before saving it.
    const passwordHash = await bcrypt.hash(password, 10);

    // Create the new user.
    let user;

    try {
        user = await userModel.createUser(
            username,
            email,
            passwordHash
        );
    } catch (error) {
        // Handle duplicate email requests.
        if (
            error.code === '23505' &&
            error.constraint?.includes('email')
        ) {
            throw new AppError('Email already exists.', 409);
        }

        throw error;
    }

    // Return the registration result.
    return {
        message: 'Registration successful.',
        user,
    };
};

module.exports = {
    registerUser,
};
