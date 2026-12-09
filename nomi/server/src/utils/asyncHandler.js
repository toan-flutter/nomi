const asyncHandler = (fn) => {
    return (req, res, next) => {
        // Forward rejected promises to the error middleware.
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};

module.exports = asyncHandler;
