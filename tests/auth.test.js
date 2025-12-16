const request = require('supertest');

const { createApp } = require('../src/app');
const { MemoryUserStore } = require('../src/store/memoryUserStore');

function getCookieFromResponse(res, cookieName) {
  const setCookie = res.headers['set-cookie'];
  if (!setCookie || setCookie.length === 0) return null;

  const raw = setCookie.find((c) => c.startsWith(`${cookieName}=`));
  if (!raw) return null;
  return raw.split(';')[0];
}

describe('auth system', () => {
  const cookieName = 'test_auth';
  const jwtSecret = 'test-secret';

  let userStore;
  let app;

  beforeEach(() => {
    userStore = new MemoryUserStore();
    app = createApp({
      userStore,
      jwtSecret,
      cookieName,
      nodeEnv: 'test',
      allowElevatedRegistration: true,
      logger: false
    });
  });

  test('register creates a user, hashes password, and sets httpOnly cookie', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'a@example.com', password: 'password123' })
      .expect(201);

    expect(res.body.user).toMatchObject({
      email: 'a@example.com',
      role: 'user',
      tier: 'free'
    });

    expect(res.body.user.passwordHash).toBeUndefined();

    const cookie = getCookieFromResponse(res, cookieName);
    expect(cookie).toBeTruthy();

    const setCookie = res.headers['set-cookie'].find((c) => c.startsWith(`${cookieName}=`));
    expect(setCookie).toContain('HttpOnly');

    const stored = userStore.findByEmail('a@example.com');
    expect(stored).toBeTruthy();
    expect(stored.passwordHash).toBeTruthy();
    expect(stored.passwordHash).not.toBe('password123');
  });

  test('login works and /me requires auth', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ email: 'b@example.com', password: 'password123' })
      .expect(201);

    await request(app).get('/api/auth/me').expect(401);

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'b@example.com', password: 'password123' })
      .expect(200);

    const cookie = getCookieFromResponse(loginRes, cookieName);

    const meRes = await request(app).get('/api/auth/me').set('Cookie', cookie).expect(200);
    expect(meRes.body.user.email).toBe('b@example.com');
  });

  test('refresh rotates cookie and logout clears cookie', async () => {
    const regRes = await request(app)
      .post('/api/auth/register')
      .send({ email: 'c@example.com', password: 'password123' })
      .expect(201);

    const cookie = getCookieFromResponse(regRes, cookieName);

    const refreshRes = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', cookie)
      .expect(200);

    const refreshCookie = getCookieFromResponse(refreshRes, cookieName);
    expect(refreshCookie).toBeTruthy();

    const logoutRes = await request(app).post('/api/auth/logout').expect(200);
    const setCookie = logoutRes.headers['set-cookie'].find((c) => c.startsWith(`${cookieName}=`));
    expect(setCookie).toBeTruthy();
  });

  test('role/tier middleware denies unauthorized access', async () => {
    const freeRes = await request(app)
      .post('/api/auth/register')
      .send({ email: 'free@example.com', password: 'password123' })
      .expect(201);
    const freeCookie = getCookieFromResponse(freeRes, cookieName);

    const premiumRes = await request(app)
      .post('/api/auth/register')
      .send({ email: 'premium@example.com', password: 'password123', tier: 'premium' })
      .expect(201);
    const premiumCookie = getCookieFromResponse(premiumRes, cookieName);

    const adminRes = await request(app)
      .post('/api/auth/register')
      .send({ email: 'admin@example.com', password: 'password123', role: 'admin' })
      .expect(201);
    const adminCookie = getCookieFromResponse(adminRes, cookieName);

    await request(app).get('/api/content/premium').set('Cookie', freeCookie).expect(403);
    await request(app).get('/api/content/premium').set('Cookie', premiumCookie).expect(200);
    await request(app).get('/api/content/premium').set('Cookie', adminCookie).expect(200);

    await request(app).get('/api/content/admin').set('Cookie', premiumCookie).expect(403);
    await request(app).get('/api/content/admin').set('Cookie', adminCookie).expect(200);
  });
});
