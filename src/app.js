const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const { authRouter } = require('./routes/auth');
const { contentRouter } = require('./routes/content');

function createApp({
  userStore,
  jwtSecret,
  cookieName,
  nodeEnv,
  frontendOrigin,
  allowElevatedRegistration,
  logger = nodeEnv !== 'test'
}) {
  const app = express();

  if (logger) {
    app.use(morgan('dev'));
  }

  app.use(
    cors({
      origin: frontendOrigin || true,
      credentials: true
    })
  );

  app.use(express.json());
  app.use(cookieParser());

  app.get('/api/health', (_req, res) => res.json({ ok: true }));

  app.use(
    '/api/auth',
    authRouter({ userStore, jwtSecret, cookieName, nodeEnv, allowElevatedRegistration })
  );
  app.use('/api/content', contentRouter({ jwtSecret, cookieName }));

  const publicDir = path.join(process.cwd(), 'public');
  app.use(express.static(publicDir));

  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found' });
    return res.sendFile(path.join(publicDir, 'index.html'));
  });

  return app;
}

module.exports = { createApp };
