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

// Login.
const loginUser = async (req, res) => {
  const result = await authService.loginUser(req.body);

  return res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: result,
  });
};

// Refresh access token.
const refreshAccessToken = async (req, res) => {
  const result = await authService.refreshAccessToken(req.body);

  return res.status(200).json({
    success: true,
    message: 'Access token refreshed successfully.',
    data: result,
  });
};

// Logout.
const logoutUser = async (req, res) => {
  await authService.logoutUser(req.body);

  return res.status(200).json({
    success: true,
    message: 'Logout successful.',
  });
};

module.exports = {
  registerUser,
  verifyEmail,
  resendOtp,
  loginUser,
  refreshAccessToken,
  logoutUser,
};