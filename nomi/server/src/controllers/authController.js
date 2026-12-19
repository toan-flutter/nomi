const authService = require('../services/authService');

const registerUser = async (req, res) => {
  const result = await authService.registerUser(req.body);

  res.status(201).json({
    success: true,
    message: result.message,
  });
};

const verifyEmail = async (req, res) => {
  const result = await authService.verifyEmail(req.body);

  res.status(200).json({
    success: true,
    message: result.message,
  });
};

const resendOtp = async (req, res) => {
  const result = await authService.resendOtp(req.body);

  res.status(200).json({
    success: true,
    message: result.message,
  });
};

const loginUser = async (req, res) => {
  const result = await authService.loginUser(req.body);

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: result,
  });
};

const refreshAccessToken = async (req, res) => {
  const result = await authService.refreshAccessToken(req.body);

  res.status(200).json({
    success: true,
    message: 'Access token refreshed successfully.',
    data: result,
  });
};

const logoutUser = async (req, res) => {
  const result = await authService.logoutUser(req.body);

  res.status(200).json({
    success: true,
    message: result.message,
  });
};

const getCurrentUser = async (req, res) => {
  const result = await authService.getCurrentUser(req.userId);

  res.status(200).json({
    success: true,
    message: 'User retrieved successfully.',
    data: result,
  });
};

module.exports = {
  registerUser,
  verifyEmail,
  resendOtp,
  loginUser,
  refreshAccessToken,
  logoutUser,
  getCurrentUser,
};