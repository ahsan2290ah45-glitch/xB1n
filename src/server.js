const { config } = require('./config');
const { FileUserStore } = require('./store/fileUserStore');
const { createApp } = require('./app');

const userStore = new FileUserStore({ dataDir: config.dataDir });

const app = createApp({
  userStore,
  jwtSecret: config.jwtSecret,
  cookieName: config.cookieName,
  nodeEnv: config.nodeEnv,
  frontendOrigin: config.frontendOrigin,
  allowElevatedRegistration: config.allowElevatedRegistration
});

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on http://localhost:${config.port}`);
});
