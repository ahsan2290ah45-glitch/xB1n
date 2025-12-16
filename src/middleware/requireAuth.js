const { verifySessionToken } = require('../auth/jwt');

function requireAuth({ jwtSecret, cookieName }) {
  return (req, res, next) => {
    const token = req.cookies?.[cookieName];
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    try {
      const payload = verifySessionToken({ jwtSecret, token });
      req.auth = {
        userId: payload.uid,
        role: payload.role,
        tier: payload.tier
      };

      return next();
    } catch {
      return res.status(401).json({ error: 'Unauthorized' });
    }
  };
}

module.exports = { requireAuth };
