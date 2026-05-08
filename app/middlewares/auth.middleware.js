const jwt = require('jsonwebtoken');
const config = require('../config');
const ApiError = require('../api-error');

module.exports = (req, _res, next) => {
  const token = req.cookies?.accessToken || req.headers.authorization?.slice(7) || null;

  if (!token) {
    return next(new ApiError(401, 'Unauthorized')); 
  }

  try {
    const payload = jwt.verify(token, config.jwt.secret);
    req.user = {
      id: payload.sub,
      email: payload.email,
    };
    return next();
  } catch (_error) {
    return next(new ApiError(401, 'Invalid or expired token'));
  }
};
