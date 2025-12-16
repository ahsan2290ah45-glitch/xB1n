const path = require('path');

require('dotenv').config();

const NODE_ENV = process.env.NODE_ENV || 'development';

const config = {
  nodeEnv: NODE_ENV,
  port: Number(process.env.PORT || 3000),
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  cookieName: process.env.COOKIE_NAME || 'auth_token',
  dataDir: path.resolve(process.cwd(), 'data'),
  frontendOrigin: process.env.FRONTEND_ORIGIN || undefined,
  allowElevatedRegistration:
    process.env.ALLOW_ELEVATED_REGISTRATION === 'true' || NODE_ENV === 'test'
};

module.exports = { config };
