const express = require('express');
const router = express.Router();

const passwordResetController = require('../controllers/passwordResetController');
const validateMiddleware = require('../middlewares/validateMiddleware');
const asyncHandler = require('../utils/asyncHandler');

const {
    forgotPasswordSchema,
    verifyResetOtpSchema,
    resetPasswordSchema,
} = require('../validators/passwordResetValidator');

router.post(
    '/forgot-password',
    validateMiddleware(forgotPasswordSchema),
    asyncHandler(passwordResetController.forgotPassword)
);

router.post(
    '/verify-otp',
    validateMiddleware(verifyResetOtpSchema),
    asyncHandler(passwordResetController.verifyOtp)
);

router.post(
    '/reset-password',
    validateMiddleware(resetPasswordSchema),
    asyncHandler(passwordResetController.resetPassword)
);

module.exports = router;