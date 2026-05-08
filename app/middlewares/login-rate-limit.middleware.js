const rateLimit = require('express-rate-limit');
const config = require('../config');

module.exports = rateLimit({
  windowMs: config.auth.loginWindowMs,
  max: config.auth.loginMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many login requests, please try again later.',
  },
});
