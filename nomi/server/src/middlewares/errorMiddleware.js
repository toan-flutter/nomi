const errorMiddleware = (err, req, res, next) => {
    // Avoid sending a response twice.
    if (res.headersSent) {
        return next(err);
    }

    // Use the error status code or default to 500.
    const statusCode = err.statusCode || 500;

    // Log unexpected errors for debugging.
    if (!err.isOperational) {
        console.error(err);
    }

    // Create the default error response.
    const response = {
        success: false,
        message: 'Internal server error.',
    };

    // Return details for expected application errors.
    if (err.isOperational) {
        response.message = err.message;

        if (err.errors) {
            response.errors = err.errors;
        }
    }

    // Send the error response to the client.
    res.status(statusCode).json(response);
};

module.exports = errorMiddleware;
