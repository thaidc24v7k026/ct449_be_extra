const config = {
  app: {
    port: process.env.PORT || 3000,
    env: process.env.NODE_ENV || 'development',
    corsOrigin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : 'http://localhost:3001',
  },
  db: {
    uri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/contactbook',
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    accessExpire: process.env.JWT_ACCESS_EXPIRE,
    refreshExpireDays: Number(process.env.JWT_REFRESH_EXPIRE_DAYS || 7),
  },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
  },
  auth: {
    loginWindowMs: Number(process.env.LOGIN_WINDOW_MS || 15 * 60 * 1000),
    loginMaxRequests: Number(process.env.LOGIN_MAX_REQUESTS || 10),
  },
};

module.exports = config;
