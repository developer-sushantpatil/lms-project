const jwt = require('jsonwebtoken');
const config = require('../config/env');

function authAccess(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  try {
    const payload = jwt.verify(token, config.jwt.accessSecret);
    req.user = { id: payload.userId };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired access token' });
  }
}

function authRefresh(req, res, next) {
  const token = req.body.refresh_token || req.cookies?.refresh_token;
  if (!token) {
    return res.status(401).json({ error: 'Refresh token required' });
  }
  try {
    const payload = jwt.verify(token, config.jwt.refreshSecret);
    req.user = { id: payload.userId };
    req.refreshToken = token;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
}

module.exports = { authAccess, authRefresh };
