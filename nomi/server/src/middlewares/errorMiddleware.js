const AppError = require('../errors/AppError');

const errorMiddleware = (error, req, res, next) => {
    let err = error;

    if (err.type === 'entity.parse.failed') {
        err = new AppError('Invalid JSON request body.', 400);
    } else if (err.code === '23505') {
        err = new AppError('Resource already exists.', 409);
    }

    if (!(err instanceof AppError)) {
        console.error(err);
        err = new AppError('Internal server error.', 500);
    }

    if (err.statusCode >= 500) {
        console.error(error);
    }

    res.status(err.statusCode).json({
        success: false,
        message: err.message,
        ...(err.errors && { errors: err.errors }),
    });
};

module.exports = errorMiddleware;