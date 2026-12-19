const passwordResetService = require('../services/passwordResetService');

const forgotPassword = async (req, res) => {
    const result = await passwordResetService.forgotPassword(req.body);

    res.status(200).json({
        success: true,
        ...result,
    });
};

const verifyOtp = async (req, res) => {
    const result = await passwordResetService.verifyResetOtp(req.body);

    res.status(200).json({
        success: true,
        ...result,
    });
};

const resetPassword = async (req, res) => {
    const result = await passwordResetService.resetPassword(req.body);

    res.status(200).json({
        success: true,
        ...result,
    });
};

module.exports = {
    forgotPassword,
    verifyOtp,
    resetPassword,
};