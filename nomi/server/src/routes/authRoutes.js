const express = require('express');

const authController = require('../controllers/authController');
const validateMiddleware = require('../middlewares/validateMiddleware');
const asyncHandler = require('../utils/asyncHandler');

const {
  registerSchema,
  verifyEmailSchema,
  resendOtpSchema,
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

module.exports = router;