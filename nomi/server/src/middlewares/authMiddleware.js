const jwt = require('jsonwebtoken');
const AppError = require('../errors/AppError');

const authMiddleware = (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return next(new AppError('Access token is required.', 401));
  }

  const accessToken = authorization.split(' ')[1];

  try {
    const decoded = jwt.verify(
      accessToken,
      process.env.JWT_ACCESS_SECRET
    );

    if (!decoded.sub) {
      return next(new AppError('Invalid access token.', 401));
    }

    req.userId = decoded.sub;

    next();
  } catch (error) {
    return next(new AppError('Invalid or expired access token.', 401));
  }
};

module.exports = authMiddleware;