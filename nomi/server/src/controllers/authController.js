const authService = require('../services/authService');

const register = async (req, res) => {
    const result = await authService.register(req.body);

    res.status(201).json({
        success: true,
        ...result,
    });
};

const verifyEmail = async (req, res) => {
    const result = await authService.verifyEmail(req.body);

    res.status(200).json({
        success: true,
        ...result,
    });
};

const resendOtp = async (req, res) => {
    const result = await authService.resendOtp(req.body);

    res.status(200).json({
        success: true,
        ...result,
    });
};

const login = async (req, res) => {
    const result = await authService.login(req.body);

    res.status(200).json({
        success: true,
        ...result,
    });
};

const refresh = async (req, res) => {
    const result = await authService.refreshAccessToken(req.body);

    res.status(200).json({
        success: true,
        ...result,
    });
};

const logout = async (req, res) => {
    const result = await authService.logout(req.body);

    res.status(200).json({
        success: true,
        ...result,
    });
};

const me = async (req, res) => {
    const user = await authService.getCurrentUser(req.userId);

    res.status(200).json({
        success: true,
        user,
    });
};

module.exports = {
    register,
    verifyEmail,
    resendOtp,
    login,
    refresh,
    logout,
    me,
};