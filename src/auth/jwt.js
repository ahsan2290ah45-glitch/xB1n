const jwt = require('jsonwebtoken');

function signSessionToken({ jwtSecret, user, expiresIn = '15m' }) {
  return jwt.sign(
    {
      uid: user.id,
      role: user.role,
      tier: user.tier
    },
    jwtSecret,
    { expiresIn }
  );
}

function verifySessionToken({ jwtSecret, token }) {
  return jwt.verify(token, jwtSecret);
}

module.exports = { signSessionToken, verifySessionToken };
