const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { hashPassword, tokenHash, expiresAt } = require('../src/auth');

const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'regnant-security-'));
process.env.DATABASE_PATH = path.join(directory, 'test.sqlite');
process.env.NODE_ENV = 'test';
delete process.env.DEV_ADMIN_EMAIL;
delete process.env.DEV_ADMIN_PASSWORD;
delete process.env.EXPOSE_DEV_RESET_TOKEN;

const { server, db } = require('../src/server');
let origin;

test.before(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  db.close();
  fs.rmSync(directory, { recursive: true, force: true });
});

async function request(route, options = {}) {
  const response = await fetch(`${origin}${route}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });
  return { response, data: await response.json() };
}

test('does not create a privileged account from hardcoded credentials', () => {
  assert.equal(db.prepare('SELECT COUNT(*) count FROM users').get().count, 0);
});

test('blocks cross-site state changes and does not expose reset tokens by default', async () => {
  const registered = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'Security Tester', email: 'security@example.com', password: 'Long-enough-password' })
  });
  assert.equal(registered.response.status, 201);
  const sessionCookie = registered.response.headers.get('set-cookie').split(';')[0];

  const logout = await request('/api/auth/logout', {
    method: 'POST',
    headers: { Cookie: sessionCookie, Origin: 'https://attacker.example' }
  });
  assert.equal(logout.response.status, 403);

  const currentSession = await request('/api/session', { headers: { Cookie: sessionCookie } });
  assert.equal(currentSession.data.user.email, 'security@example.com');

  const forgot = await request('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email: 'security@example.com' })
  });
  assert.equal(forgot.response.status, 200);
  assert.equal(Object.hasOwn(forgot.data, 'developmentToken'), false);
});

test('revokes existing sessions after a password reset', async () => {
  const user = db.prepare('SELECT id FROM users WHERE email=?').get('security@example.com');
  const resetToken = 'one-time-reset-token';
  db.prepare('INSERT OR REPLACE INTO password_resets(token_hash,user_id,expires_at) VALUES(?,?,?)').run(tokenHash(resetToken), user.id, expiresAt(1));

  const reset = await request('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token: resetToken, password: 'A-new-long-password' })
  });
  assert.equal(reset.response.status, 200);
  assert.equal(db.prepare('SELECT COUNT(*) count FROM sessions WHERE user_id=?').get(user.id).count, 0);
});

test('limits editors to non-sensitive administration data', async () => {
  db.prepare('INSERT INTO users(name,email,password_hash,role,verified_at) VALUES(?,?,?,?,?)').run(
    'Content Editor',
    'editor@example.com',
    hashPassword('Editor-password-2026'),
    'EDITOR',
    new Date().toISOString()
  );
  const login = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'editor@example.com', password: 'Editor-password-2026' })
  });
  const sessionCookie = login.response.headers.get('set-cookie').split(';')[0];

  const overview = await request('/api/admin/overview', { headers: { Cookie: sessionCookie } });
  assert.equal(overview.response.status, 200);

  const users = await request('/api/admin/users', { headers: { Cookie: sessionCookie } });
  assert.equal(users.response.status, 403);

  const messages = await request('/api/admin/messages', { headers: { Cookie: sessionCookie } });
  assert.equal(messages.response.status, 403);
});

test('rejects oversized user-controlled fields', async () => {
  const result = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: 'x'.repeat(121), email: 'long@example.com', password: 'Long-enough-password' })
  });
  assert.equal(result.response.status, 422);
});
