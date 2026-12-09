const express = require('express');

const authController = require('../controllers/authController');
const validateMiddleware = require('../middlewares/validateMiddleware');
const { registerSchema } = require('../validators/authValidator');

const router = express.Router();

// Register a new account.
router.post(
    '/register',
    validateMiddleware(registerSchema),
    authController.registerUser
);

module.exports = router;
