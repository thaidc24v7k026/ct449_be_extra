const express = require('express');
const auth = require('../controllers/auth.controller');
const authenticate = require('../middlewares/auth.middleware');
const loginRateLimit = require('../middlewares/login-rate-limit.middleware');

const router = express.Router();

router.post('/register', auth.register);
router.post('/login', loginRateLimit, auth.login);
router.post('/google', auth.googleLogin);
router.post('/refresh', auth.refresh);
router.post('/logout', auth.logout);
router.get('/me', authenticate, auth.me);

module.exports = router;
