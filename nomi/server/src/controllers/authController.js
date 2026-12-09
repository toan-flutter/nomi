const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');

// Handle the registration request.
const registerUser = asyncHandler(async (req, res) => {
    const { username, email, password } = req.body;

    const result = await authService.registerUser(
        username,
        email,
        password
    );

    res.status(201).json({
        success: true,
        message: result.message,
        data: result.user,
    });
});

module.exports = {
    registerUser,
};
