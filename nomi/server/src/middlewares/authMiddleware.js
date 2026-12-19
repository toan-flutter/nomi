const jwt = require('jsonwebtoken');
const AppError = require('../errors/AppError');

const authMiddleware = (req, res, next) => {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith('Bearer ')) {
        return next(new AppError('Authentication required.', 401));
    }

    const token = authorization.slice(7).trim();

    if (!token) {
        return next(new AppError('Invalid access token.', 401));
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_ACCESS_SECRET
        );

        if (decoded.type !== 'access' || !decoded.sub) {
            throw new Error('Invalid token payload.');
        }

        req.userId = decoded.sub;

        next();
    } catch (error) {
        next(new AppError('Invalid or expired access token.', 401));
    }
};

module.exports = authMiddleware;