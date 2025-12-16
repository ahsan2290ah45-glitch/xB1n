function getAccessLevel({ role, tier }) {
  if (role === 'admin') return 'admin';
  if (tier === 'premium') return 'premium';
  return 'free';
}

function hasAccess(current, required) {
  if (required === 'free') return true;
  if (required === 'premium') return current === 'premium' || current === 'admin';
  if (required === 'admin') return current === 'admin';
  return false;
}

function requireAccess(requiredLevel) {
  return (req, res, next) => {
    const current = getAccessLevel({ role: req.auth?.role, tier: req.auth?.tier });
    if (!hasAccess(current, requiredLevel)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    return next();
  };
}

module.exports = { requireAccess, getAccessLevel, hasAccess };
