const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

const loginAttempts = new Map();
const loginWindowMs = 15 * 60 * 1000;
const maxLoginAttempts = 10;

function limitLoginAttempts(req, res, next) {
  const now = Date.now();
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const attempt = loginAttempts.get(ip);

  if (!attempt || now - attempt.firstAttemptAt > loginWindowMs) {
    loginAttempts.set(ip, { count: 1, firstAttemptAt: now });
    return next();
  }

  if (attempt.count >= maxLoginAttempts) {
    return res.status(429).json({ error: 'Too many login attempts. Please try again later.' });
  }

  loginAttempts.set(ip, {
    count: attempt.count + 1,
    firstAttemptAt: attempt.firstAttemptAt
  });

  next();
}

router.post('/login', limitLoginAttempts, authController.login);
router.post('/logout', authController.logout);

module.exports = router;
