const { z } = require('zod');

const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username must contain at least 3 characters.')
    .max(30, 'Username cannot exceed 30 characters.'),

  email: z
    .string()
    .trim()
    .pipe(z.email('Invalid email address.'))
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(8, 'Password must contain at least 8 characters.'),
});

const verifyEmailSchema = z.object({
  email: z
    .string()
    .trim()
    .pipe(z.email('Invalid email address.'))
    .transform((value) => value.toLowerCase()),

  otp: z
    .string()
    .regex(/^\d{6}$/, 'OTP must contain exactly 6 digits.'),
});

const resendOtpSchema = z.object({
  email: z
    .string()
    .trim()
    .pipe(z.email('Invalid email address.'))
    .transform((value) => value.toLowerCase()),
});

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .pipe(z.email('Invalid email address.'))
    .transform((value) => value.toLowerCase()),

  password: z
    .string()
    .min(1, 'Password is required.'),
});

const refreshSchema = z.object({
  refreshToken: z
    .string()
    .min(1, 'Refresh token is required.'),
});

const logoutSchema = z.object({
  refreshToken: z
    .string()
    .min(1, 'Refresh token is required.'),
});

module.exports = {
  registerSchema,
  verifyEmailSchema,
  resendOtpSchema,
  loginSchema,
  refreshSchema,
  logoutSchema,
};
