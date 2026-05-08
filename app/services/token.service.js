const jwt = require('jsonwebtoken');
const config = require('../config');

class TokenService {
  generateAccessToken(user) {
    return jwt.sign(
      {
        email: user.email,
      },
      config.jwt.secret,
      {
        subject: String(user._id),
        expiresIn: config.jwt.accessExpire,
      },
    );
  }

  generateRefreshToken(user) {
    return jwt.sign(
      {
        type: 'refresh',
      },
      config.jwt.secret,
      {
        subject: String(user._id),
        expiresIn: config.jwt.refreshExpireDays + 'd',
      },
    );
  }

  verifyToken(token) {
    try {
      return jwt.verify(token, config.jwt.secret);
    } catch (_error) {
      return null;
    }
  }
}

module.exports = TokenService;
