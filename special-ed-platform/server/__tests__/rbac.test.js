const request = require('supertest');
const app = require('../app');

async function register(role, email) {
  const res = await request(app).post('/api/auth/register').send({
    name: `${role} user`,
    email,
    password: 'Password1',
    role
  });
  return res.body.data.accessToken;
}

describe('RBAC', () => {
  it('blocks non-admin from /api/admin/dashboard-stats', async () => {
    const teacherToken = await register('teacher', 't_rbac@example.com');
    const res = await request(app)
      .get('/api/admin/dashboard-stats')
      .set('Authorization', `Bearer ${teacherToken}`);
    expect(res.statusCode).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('allows admin to access /api/admin/dashboard-stats', async () => {
    const adminToken = await register('admin', 'a_rbac@example.com');
    const res = await request(app)
      .get('/api/admin/dashboard-stats')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('totals');
  });
});

