const { z } = require('zod');

// Define the registration request validation rules.
const registerSchema = z.object({
    username: z
        .string()
        .trim()
        .min(3, {
            error: 'Username must be at least 3 characters.',
        })
        .max(30, {
            error: 'Username must not exceed 30 characters.',
        }),

    email: z
        .string()
        .trim()
        .pipe(
            z.email({
                error: 'Invalid email address.',
            })
        )
        .transform((value) => value.toLowerCase()),

    password: z
        .string()
        .min(8, {
            error: 'Password must be at least 8 characters long.',
        }),
});

module.exports = {
    registerSchema,
};
