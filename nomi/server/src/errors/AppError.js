class AppError extends Error {
    constructor(message, statusCode = 500, errors = null) {
        super(message);

        this.statusCode = statusCode;
        this.isOperational = true;
        this.errors = errors;

        // Capture the stack trace from this error.
        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = AppError;
