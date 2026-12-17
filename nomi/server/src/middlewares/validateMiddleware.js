const AppError = require('../errors/AppError');

// Validate request body using the provided schema.
const validateMiddleware = (schema) => {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);

        // Return validation errors if the data is invalid.
        if (!result.success) {
            const errors = result.error.issues.map((issue) => ({
                field: issue.path.join('.'),
                message: issue.message,
            }));

            return next(
                new AppError('Validation failed.', 400, errors)
            );
        }

        // Replace request body with validated data.
        req.body = result.data;

        next();
    };
};

module.exports = validateMiddleware;
