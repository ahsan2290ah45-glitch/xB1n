const express = require('express');
const bcrypt = require('bcryptjs');

const { signSessionToken } = require('../auth/jwt');
const { setSessionCookie, clearSessionCookie } = require('../auth/cookies');
const { requireAuth } = require('../middleware/requireAuth');

function sanitizeUser(user) {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    tier: user.tier,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

function authRouter({ userStore, jwtSecret, cookieName, nodeEnv, allowElevatedRegistration }) {
  const router = express.Router();

  router.post('/register', async (req, res) => {
    const { email, password, tier, role } = req.body || {};

    if (!email || typeof email !== 'string') {
      return res.status(400).json({ error: 'Email is required' });
    }

    if (!password || typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const safeTier = allowElevatedRegistration && tier === 'premium' ? 'premium' : 'free';
    const safeRole = allowElevatedRegistration && role === 'admin' ? 'admin' : 'user';

    try {
      const user = userStore.createUser({ email, passwordHash, tier: safeTier, role: safeRole });
      const token = signSessionToken({ jwtSecret, user });
      setSessionCookie({ res, cookieName, token, nodeEnv });
      return res.status(201).json({ user: sanitizeUser(user) });
    } catch (err) {
      if (err.code === 'EMAIL_TAKEN') {
        return res.status(409).json({ error: 'Email already in use' });
      }

      return res.status(500).json({ error: 'Registration failed' });
    }
  });

  router.post('/login', async (req, res) => {
    const { email, password } = req.body || {};

    if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = userStore.findByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = signSessionToken({ jwtSecret, user });
    setSessionCookie({ res, cookieName, token, nodeEnv });
    return res.json({ user: sanitizeUser(user) });
  });

  router.post('/logout', (req, res) => {
    clearSessionCookie({ res, cookieName, nodeEnv });
    return res.json({ ok: true });
  });

  router.post('/refresh', requireAuth({ jwtSecret, cookieName }), (req, res) => {
    const user = userStore.findById(req.auth.userId);
    if (!user) {
      clearSessionCookie({ res, cookieName, nodeEnv });
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const token = signSessionToken({ jwtSecret, user });
    setSessionCookie({ res, cookieName, token, nodeEnv });
    return res.json({ user: sanitizeUser(user) });
  });

  router.get('/me', requireAuth({ jwtSecret, cookieName }), (req, res) => {
    const user = userStore.findById(req.auth.userId);
    if (!user) {
      clearSessionCookie({ res, cookieName, nodeEnv });
      return res.status(401).json({ error: 'Unauthorized' });
    }

    return res.json({ user: sanitizeUser(user) });
  });

  return router;
}

module.exports = { authRouter };
