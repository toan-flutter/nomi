const express = require('express');

const authController = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');
const validateMiddleware = require('../middlewares/validateMiddleware');
const asyncHandler = require('../utils/asyncHandler');
const authValidator = require('../validators/authValidator');

const router = express.Router();

// Register
router.post(
  '/register',
  validateMiddleware(authValidator.registerSchema),
  asyncHandler(authController.registerUser)
);

// Verify email
router.post(
  '/verify-email',
  validateMiddleware(authValidator.verifyEmailSchema),
  asyncHandler(authController.verifyEmail)
);

// Resend OTP
router.post(
  '/resend-otp',
  validateMiddleware(authValidator.resendOtpSchema),
  asyncHandler(authController.resendOtp)
);

// Login
router.post(
  '/login',
  validateMiddleware(authValidator.loginSchema),
  asyncHandler(authController.loginUser)
);

// Refresh access token
router.post(
  '/refresh',
  validateMiddleware(authValidator.refreshSchema),
  asyncHandler(authController.refreshAccessToken)
);

// Logout
router.post(
  '/logout',
  validateMiddleware(authValidator.logoutSchema),
  asyncHandler(authController.logoutUser)
);

// Current user
router.get(
  '/me',
  authMiddleware,
  asyncHandler(authController.getCurrentUser)
);

module.exports = router;