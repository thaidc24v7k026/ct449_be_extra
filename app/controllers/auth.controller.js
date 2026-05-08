const ApiError = require('../api-error');
const config = require('../config');
const MongoDB = require('../utils/mongodb.util');
const AuthService = require('../services/auth.service');
const { setAuthCookies, clearAuthCookies } = require('../utils/cookie.util');

exports.register = async (req, res, next) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim();
  const password = String(req.body?.password || '');

  if (!name || !email || !password) {
    return next(new ApiError(400, 'Tên, email và mật khẩu là bắt buộc'));
  }

  if (password.length < 6) {
    return next(new ApiError(400, 'Mật khẩu phải có ít nhất 6 ký tự'));
  }

  try {
    const authService = new AuthService(MongoDB.client);
    const user = await authService.register(name, email, password);

    return res.status(201).json({
      message: 'Đăng ký thành công',
      user,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return next(new ApiError(409, 'Tài khoản đã tồn tại'));
    }
    if (error instanceof ApiError) return next(error);
    return next(new ApiError(500, 'Đăng ký thất bại'));
  }
};

exports.login = async (req, res, next) => {
  const email = String(req.body?.email || '').trim();
  const password = String(req.body?.password || '');

  if (!email || !password) {
    return next(new ApiError(400, 'Email và mật khẩu là bắt buộc'));
  }

  try {
    const authService = new AuthService(MongoDB.client);
    const { accessToken, refreshToken, user } = await authService.login(email, password);

    setAuthCookies(res, accessToken, refreshToken);

    return res.json({
      message: 'Đăng nhập thành công',
      user,
    });
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    return next(new ApiError(500, 'Đăng nhập thất bại'));
  }
};

exports.refresh = async (req, res, next) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) {
    return next(new ApiError(400, 'Refresh token is required'));
  }

  try {
    const authService = new AuthService(MongoDB.client);
    const { newAccessToken, newRefreshToken } = await authService.refreshTokens(refreshToken);

    setAuthCookies(res, newAccessToken, newRefreshToken);

    return res.json({ message: 'Token refreshed successfully' });
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    return next(new ApiError(401, 'Invalid refresh token'));
  }
};

exports.googleLogin = async (req, res, next) => {
  const idToken = String(req.body?.idToken || req.body?.token || '').trim();
  if (!idToken) {
    return next(new ApiError(400, 'Google token is required'));
  }

  if (!config.google.clientId) {
    return next(new ApiError(500, 'GOOGLE_CLIENT_ID is not configured'));
  }

  try {
    const authService = new AuthService(MongoDB.client);
    const { accessToken, refreshToken, user } = await authService.googleLogin(idToken);

    setAuthCookies(res, accessToken, refreshToken);

    return res.json({
      message: 'Google login successful',
      user,
    });
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    return next(new ApiError(401, 'Invalid Google token'));
  }
};

exports.logout = async (req, res, next) => {
  clearAuthCookies(res);
  return res.json({ message: 'Logout successful' });
};

exports.me = async (req, res, next) => {
  try {
    const authService = new AuthService(MongoDB.client);
    const user = await authService.getMe(req.user.id);

    return res.json({ user });
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    return next(new ApiError(500, 'Could not get profile'));
  }
};
