const express = require('express');

const authController = require('../controllers/authController');

const validateMiddleware = require('../middlewares/validateMiddleware');
const asyncHandler = require('../utils/asyncHandler');

const {
  registerSchema,
  verifyEmailSchema,
  resendOtpSchema,
  loginSchema,
  refreshTokenSchema,
  logoutSchema,
} = require('../validators/authValidator');

const router = express.Router();

// Register.
router.post(
  '/register',
  validateMiddleware(registerSchema),
  asyncHandler(authController.registerUser)
);

// Verify email.
router.post(
  '/verify-email',
  validateMiddleware(verifyEmailSchema),
  asyncHandler(authController.verifyEmail)
);

// Resend OTP.
router.post(
  '/resend-otp',
  validateMiddleware(resendOtpSchema),
  asyncHandler(authController.resendOtp)
);

// Login.
router.post(
  '/login',
  validateMiddleware(loginSchema),
  asyncHandler(authController.loginUser)
);

// Refresh access token.
router.post(
  '/refresh',
  validateMiddleware(refreshTokenSchema),
  asyncHandler(authController.refreshAccessToken)
);

// Logout.
router.post(
  '/logout',
  validateMiddleware(logoutSchema),
  asyncHandler(authController.logoutUser)
);

module.exports = router;