function getCookieOptions(nodeEnv) {
  const isProd = nodeEnv === 'production';

  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/'
  };
}

function setSessionCookie({ res, cookieName, token, nodeEnv }) {
  res.cookie(cookieName, token, getCookieOptions(nodeEnv));
}

function clearSessionCookie({ res, cookieName, nodeEnv }) {
  res.clearCookie(cookieName, getCookieOptions(nodeEnv));
}

module.exports = { setSessionCookie, clearSessionCookie };
