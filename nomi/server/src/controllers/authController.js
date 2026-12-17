const authService = require('../services/authService');

// Register account.
const registerUser = async (req, res) => {
  await authService.registerUser(req.body);

  return res.status(201).json({
    success: true,
    message: 'Registration successful. Please check your email for the OTP.',
  });
};

// Verify email.
const verifyEmail = async (req, res) => {
  await authService.verifyEmail(req.body);

  return res.status(200).json({
    success: true,
    message: 'Email verified successfully.',
  });
};

// Resend OTP.
const resendOtp = async (req, res) => {
  await authService.resendOtp(req.body);

  return res.status(200).json({
    success: true,
    message: 'A new OTP has been sent to your email.',
  });
};

module.exports = {
  registerUser,
  verifyEmail,
  resendOtp,
};
