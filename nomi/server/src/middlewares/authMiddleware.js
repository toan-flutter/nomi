const jwt = require('jsonwebtoken');

const AppError = require('../errors/AppError');

// Authenticate access token.
const authMiddleware = (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return next(
      new AppError('Access token is required.', 401)
    );
  }

  const accessToken = authorization.slice(7);

  if (!process.env.JWT_SECRET) {
    return next(
      new Error('JWT_SECRET is not configured.')
    );
  }

  try {
    const decoded = jwt.verify(
      accessToken,
      process.env.JWT_SECRET
    );

    req.auth = {
      userId: decoded.sub,
    };

    return next();
  } catch (error) {
    return next(
      new AppError('Invalid or expired access token.', 401)
    );
  }
};

module.exports = authMiddleware;