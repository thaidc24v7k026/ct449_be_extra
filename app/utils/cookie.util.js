const config = require('../config');

function parseExpireToMs(expiresIn) {
  const raw = String(expiresIn || '5m').trim();
  const match = raw.match(/^(\d+)([smhd])$/i);
  if (!match) return 5 * 60 * 1000;

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  if (unit === 's') return value * 1000;
  if (unit === 'm') return value * 60 * 1000;
  if (unit === 'h') return value * 60 * 60 * 1000;
  return value * 24 * 60 * 60 * 1000;
}

function getCookieOptions() {
  const isProduction = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'strict',
  };
}

function setAuthCookies(res, accessToken, refreshToken) {
  const options = getCookieOptions();
  
  res.cookie('accessToken', accessToken, {
    ...options,
    maxAge: parseExpireToMs(config.jwt.accessExpire),
  });

  res.cookie('refreshToken', refreshToken, {
    ...options,
    maxAge: config.jwt.refreshExpireDays * 24 * 60 * 60 * 1000,
  });
}

function clearAuthCookies(res) {
  const options = getCookieOptions();
  res.clearCookie('accessToken', options);
  res.clearCookie('refreshToken', options);
}

module.exports = {
  parseExpireToMs,
  setAuthCookies,
  clearAuthCookies,
};
