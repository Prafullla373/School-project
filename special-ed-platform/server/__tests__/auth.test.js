const request = require('supertest');
const app = require('../app');

describe('Auth flow', () => {
  it('GET /api/health returns success', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({ success: true, message: 'OK' });
  });

  it('register -> me -> logout works', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Teacher One',
      email: 'teacher1@example.com',
      password: 'Password1',
      role: 'teacher'
    });

    expect(reg.statusCode).toBe(201);
    expect(reg.body.success).toBe(true);
    expect(reg.body.data).toHaveProperty('accessToken');
    expect(reg.headers['set-cookie']).toBeTruthy();

    const accessToken = reg.body.data.accessToken;

    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${accessToken}`);
    expect(me.statusCode).toBe(200);
    expect(me.body.success).toBe(true);
    expect(me.body.data.user.email).toBe('teacher1@example.com');

    const out = await request(app).post('/api/auth/logout').set('Cookie', reg.headers['set-cookie']);
    expect(out.statusCode).toBe(200);
    expect(out.body.success).toBe(true);
  });

  it('login -> refresh-token rotates and returns new access token', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Student One',
      email: 'student1@example.com',
      password: 'Password1',
      role: 'student'
    });

    const login = await request(app).post('/api/auth/login').send({
      email: 'student1@example.com',
      password: 'Password1'
    });

    expect(login.statusCode).toBe(200);
    const cookie = login.headers['set-cookie'];
    expect(cookie).toBeTruthy();

    const refresh = await request(app).post('/api/auth/refresh-token').set('Cookie', cookie);
    expect(refresh.statusCode).toBe(200);
    expect(refresh.body.success).toBe(true);
    expect(refresh.body.data).toHaveProperty('accessToken');
    expect(refresh.headers['set-cookie']).toBeTruthy();
  });
});

