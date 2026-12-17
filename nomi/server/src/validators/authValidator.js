const { z } = require('zod');

const emailSchema = z
  .string()
  .trim()
  .email('Invalid email address.')
  .transform((value) => value.toLowerCase());

// Register validation.
const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username must contain at least 3 characters.')
    .max(30, 'Username must not exceed 30 characters.'),

  email: emailSchema,

  password: z
    .string()
    .min(8, 'Password must contain at least 8 characters.')
    .max(72, 'Password must not exceed 72 characters.'),
});

// Verify email validation.
const verifyEmailSchema = z.object({
  email: emailSchema,

  otp: z
    .string()
    .regex(/^\d{6}$/, 'OTP must contain exactly 6 digits.'),
});

// Resend OTP validation.
const resendOtpSchema = z.object({
  email: emailSchema,
});

module.exports = {
  registerSchema,
  verifyEmailSchema,
  resendOtpSchema,
};
