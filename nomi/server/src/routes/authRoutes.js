const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');
const validateMiddleware = require('../middlewares/validateMiddleware');
const asyncHandler = require('../utils/asyncHandler');

const {
    registerSchema,
    verifyEmailSchema,
    resendOtpSchema,
    loginSchema,
    refreshSchema,
    logoutSchema,
} = require('../validators/authValidator');

router.post(
    '/register',
    validateMiddleware(registerSchema),
    asyncHandler(authController.register)
);

router.post(
    '/verify-email',
    validateMiddleware(verifyEmailSchema),
    asyncHandler(authController.verifyEmail)
);

router.post(
    '/resend-otp',
    validateMiddleware(resendOtpSchema),
    asyncHandler(authController.resendOtp)
);

router.post(
    '/login',
    validateMiddleware(loginSchema),
    asyncHandler(authController.login)
);

router.post(
    '/refresh',
    validateMiddleware(refreshSchema),
    asyncHandler(authController.refresh)
);

router.post(
    '/logout',
    validateMiddleware(logoutSchema),
    asyncHandler(authController.logout)
);

router.get(
    '/me',
    authMiddleware,
    asyncHandler(authController.me)
);

module.exports = router;