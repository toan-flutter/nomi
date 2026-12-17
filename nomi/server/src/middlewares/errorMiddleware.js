const AppError = require('../errors/AppError');

const errorMiddleware = (error, req, res, next) => {
  console.error(error);

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
      ...(error.errors ? { errors: error.errors } : {}),
    });
  }

  return res.status(500).json({
    success: false,
    message: 'Internal server error.',
  });
};

module.exports = errorMiddleware;
