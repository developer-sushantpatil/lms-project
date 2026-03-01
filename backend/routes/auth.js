const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const config = require('../config/env');
const { validateBody } = require('../middleware/validateRequest');
const { authAccess, authRefresh } = require('../middleware/auth');
const db = require('../db/queries');

const registerSchema = {
  email: { required: true, type: 'email' },
  password: { required: true, type: 'string', minLength: 6 },
  name: { required: false, type: 'string' },
};

const loginSchema = {
  email: { required: true, type: 'string' },
  password: { required: true, type: 'string' },
};

router.post('/register', validateBody(registerSchema), async (req, res, next) => {
  try {
    const { email, password, name } = req.body;
    const existing = await db.findUserByEmail(email);
    if (existing) return res.status(409).json({ error: 'Email already registered' });
    const passwordHash = await bcrypt.hash(password, 10);
    const userId = await db.createUser(email, passwordHash, name || null);
    const user = await db.findUserById(userId);
    const accessToken = jwt.sign(
      { userId: user.id },
      config.jwt.accessSecret,
      { expiresIn: config.jwt.accessTtl }
    );
    const refreshToken = jwt.sign(
      { userId: user.id },
      config.jwt.refreshSecret,
      { expiresIn: config.jwt.refreshTtl }
    );
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    await db.insertRefreshToken(user.id, crypto.createHash('sha256').update(refreshToken).digest('hex'), expiresAt);
    res.status(201).json({
      user: { id: user.id, email: user.email, name: user.name },
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: 900,
    });
  } catch (e) {
    next(e);
  }
});

router.post('/login', validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await db.findUserByEmail(email);
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid email or password' });
    const accessToken = jwt.sign(
      { userId: user.id },
      config.jwt.accessSecret,
      { expiresIn: config.jwt.accessTtl }
    );
    const refreshToken = jwt.sign(
      { userId: user.id },
      config.jwt.refreshSecret,
      { expiresIn: config.jwt.refreshTtl }
    );
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    await db.insertRefreshToken(user.id, crypto.createHash('sha256').update(refreshToken).digest('hex'), expiresAt);
    res.json({
      user: { id: user.id, email: user.email, name: user.name },
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: 900,
    });
  } catch (e) {
    next(e);
  }
});

router.post('/refresh', authRefresh, async (req, res, next) => {
  try {
    const tokenHash = crypto.createHash('sha256').update(req.refreshToken).digest('hex');
    const row = await db.findRefreshToken(tokenHash);
    if (!row) return res.status(401).json({ error: 'Refresh token invalid or expired' });
    await db.deleteRefreshToken(tokenHash);
    const user = await db.findUserById(row.user_id);
    if (!user) return res.status(401).json({ error: 'User not found' });
    const accessToken = jwt.sign(
      { userId: user.id },
      config.jwt.accessSecret,
      { expiresIn: config.jwt.accessTtl }
    );
    const refreshToken = jwt.sign(
      { userId: user.id },
      config.jwt.refreshSecret,
      { expiresIn: config.jwt.refreshTtl }
    );
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    await db.insertRefreshToken(user.id, crypto.createHash('sha256').update(refreshToken).digest('hex'), expiresAt);
    res.json({
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: 900,
    });
  } catch (e) {
    next(e);
  }
});

router.post('/logout', authRefresh, async (req, res, next) => {
  try {
    const tokenHash = crypto.createHash('sha256').update(req.refreshToken).digest('hex');
    await db.deleteRefreshToken(tokenHash);
    res.json({ message: 'Logged out' });
  } catch (e) {
    next(e);
  }
});

router.get('/me', authAccess, async (req, res, next) => {
  try {
    const user = await db.findUserById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user: { id: user.id, email: user.email, name: user.name } });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
