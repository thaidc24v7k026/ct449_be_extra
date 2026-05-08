  const bcrypt = require('bcryptjs');
const { OAuth2Client } = require('google-auth-library');
const ApiError = require('../api-error');
const config = require('../config');
const UserService = require('./user.service');
const TokenService = require('./token.service');

const googleClient = new OAuth2Client(config.google.clientId);

class AuthService {
  constructor(client) {
    this.userService = new UserService(client);
    this.tokenService = new TokenService();
  }

  async register(name, email, password) {
    const existingUser = await this.userService.findByEmail(email);
    if (existingUser) {
      throw new ApiError(409, 'Email already exists');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.userService.create({
      name,
      email,
      passwordHash,
    });

    return this.userService.sanitizeUser(user);
  }

  async login(email, password) {
    const user = await this.userService.findByEmail(email);
    if (!user) {
      throw new ApiError(401, 'Invalid email or password');
    }

    if (!user.passwordHash) {
      throw new ApiError(401, 'This account uses Google login');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const accessToken = this.tokenService.generateAccessToken(user);
    const refreshToken = this.tokenService.generateRefreshToken(user);

    return {
      accessToken,
      refreshToken,
      user: this.userService.sanitizeUser(user),
    };
  }

  async refreshTokens(refreshToken) {
    const payload = this.tokenService.verifyToken(refreshToken);
    if (!payload || payload.type !== 'refresh') {
      throw new ApiError(401, 'Invalid refresh token');
    }

    const user = await this.userService.findById(payload.sub);
    if (!user) {
      throw new ApiError(401, 'Invalid refresh token');
    }

    const newAccessToken = this.tokenService.generateAccessToken(user);
    const newRefreshToken = this.tokenService.generateRefreshToken(user);

    return {
      newAccessToken,
      newRefreshToken,
    };
  }

  async googleLogin(idToken) {
    let ticket;
    try {
      ticket = await googleClient.verifyIdToken({
        idToken,
        audience: config.google.clientId,
      });
    } catch (_error) {
      throw new ApiError(401, 'Invalid Google token');
    }

    const payload = ticket.getPayload();

    const email = String(payload?.email || '').trim();
    const name = String(payload?.name || '').trim();
    const emailVerified = payload?.email_verified === true;

    if (!email || !emailVerified) {
      throw new ApiError(401, 'Invalid Google account');
    }

    let user = await this.userService.findByEmail(email);
    if (!user) {
      user = await this.userService.create({
        name: name || email.split('@')[0],
        email,
        passwordHash: null,
      });
    }

    const accessToken = this.tokenService.generateAccessToken(user);
    const refreshToken = this.tokenService.generateRefreshToken(user);

    return {
      accessToken,
      refreshToken,
      user: this.userService.sanitizeUser(user),
    };
  }

  async getMe(userId) {
    const user = await this.userService.findById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }
    return this.userService.sanitizeUser(user);
  }
}

module.exports = AuthService;
