const errorMiddleware = (error, req, res, next) => {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Internal server error.';
  let errors = error.errors || null;

  if (error.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON request body.';
    errors = null;
  }

  if (error.code === '23505') {
    statusCode = 409;
    message = 'Resource already exists.';
    errors = null;
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  const response = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  res.status(statusCode).json(response);
};

module.exports = errorMiddleware;
