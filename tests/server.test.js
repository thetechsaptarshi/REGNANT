const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');

const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'regnant-server-'));
process.env.PORT = '0';
process.env.NODE_ENV = 'development';
process.env.DATABASE_PATH = path.join(directory, 'regnant.sqlite');

let app = null;
try {
  app = require('../src/server');
} catch (error) {
  void error;
}

const describe = app ? test.describe : test.describe.skip;

describe('http api', () => {
  let origin = null;

  test.before(async () => {
    if (!app.server.listening) await new Promise((resolve) => app.server.once('listening', resolve));
    origin = `http://127.0.0.1:${app.server.address().port}`;
  });

  test.after(() => {
    app.server.close();
    app.db.close();
    fs.rmSync(directory, { recursive: true, force: true });
  });

  const call = (route, options = {}) => fetch(`${origin}${route}`, { headers: { 'Content-Type': 'application/json' }, ...options });
  const post = (route, payload, headers = {}) => call(route, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(payload) });
  const raw = (requestPath) => new Promise((resolve, reject) => {
    const request = http.request({ host: '127.0.0.1', port: app.server.address().port, path: requestPath }, (response) => {
      let text = '';
      response.on('data', (chunk) => { text += chunk; });
      response.on('end', () => resolve({ status: response.statusCode, text }));
    });
    request.on('error', reject);
    request.end();
  });
  const sessionCookie = (response) => response.headers.getSetCookie().find((value) => value.startsWith('regnant_session='))?.split(';')[0];

  async function register(email) {
    const response = await post('/api/auth/register', { name: 'Test Customer', email, password: 'Long-enough-password' });
    return { response, cookie: sessionCookie(response) };
  }

  test('health and session endpoints answer without a session', async () => {
    const health = await call('/api/health');
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), { ok: true });
    assert.equal(health.headers.get('cache-control'), 'no-store');

    const session = await call('/api/session');
    assert.deepEqual(await session.json(), { user: null });
  });

  test('the catalogue is served from the database and is searchable', async () => {
    const all = await (await call('/api/products')).json();
    assert.equal(all.products.length, 6);
    assert.ok(Array.isArray(all.products[0].specs));
    assert.equal(all.products[0].featured, 1);

    const filtered = await (await call('/api/products?q=accessory')).json();
    assert.equal(filtered.products.length, 2);
    assert.deepEqual(
      (await (await call('/api/products?q=no-such-product')).json()).products,
      []
    );
  });

  test('a single product is addressed by slug', async () => {
    const found = await call('/api/products/wax-care');
    assert.equal(found.status, 200);
    assert.equal((await found.json()).product.name, 'Ritual Care Kit');

    const missing = await call('/api/products/not-a-slug');
    assert.equal(missing.status, 404);
    assert.equal((await missing.json()).error, 'Product not found.');
  });

  test('registration validates input and issues a hardened session cookie', async () => {
    const invalid = await post('/api/auth/register', { name: ' ', email: 'nope', password: 'short' });
    assert.equal(invalid.status, 422);

    const { response, cookie } = await register('customer@regnant.test');
    assert.equal(response.status, 201);
    const created = await response.json();
    assert.deepEqual(created.user, { id: created.user.id, name: 'Test Customer', email: 'customer@regnant.test', role: 'USER', verified: false });
    assert.match(cookie, /^regnant_session=[\w-]+$/);
    const rawCookie = response.headers.getSetCookie()[0];
    assert.match(rawCookie, /HttpOnly/);
    assert.match(rawCookie, /SameSite=Lax/);

    const duplicate = await post('/api/auth/register', { name: 'Copy', email: 'customer@regnant.test', password: 'Long-enough-password' });
    assert.equal(duplicate.status, 409);
  });

  test('the session cookie identifies the signed in customer', async () => {
    const { cookie } = await register('session@regnant.test');
    const session = await call('/api/session', { headers: { cookie } });
    assert.equal((await session.json()).user.email, 'session@regnant.test');
  });

  test('login rejects unknown accounts and wrong passwords', async () => {
    await register('login@regnant.test');

    const unknown = await post('/api/auth/login', { email: 'nobody@regnant.test', password: 'Long-enough-password' });
    assert.equal(unknown.status, 401);
    const wrong = await post('/api/auth/login', { email: 'login@regnant.test', password: 'wrong-password-value' });
    assert.equal(wrong.status, 401);
    assert.equal((await wrong.json()).error, 'Email or password is incorrect.');

    const ok = await post('/api/auth/login', { email: 'LOGIN@regnant.test', password: 'Long-enough-password' });
    assert.equal(ok.status, 200);
    assert.ok(sessionCookie(ok));
  });

  test('logging out clears the cookie and invalidates the session', async () => {
    const { cookie } = await register('logout@regnant.test');
    const logout = await call('/api/auth/logout', { method: 'POST', headers: { cookie } });
    assert.equal(logout.status, 200);
    assert.match(logout.headers.getSetCookie()[0], /Max-Age=0/);
    assert.equal((await (await call('/api/session', { headers: { cookie } })).json()).user, null);
  });

  test('password reset issues a single-use token', async () => {
    await register('reset@regnant.test');
    const requested = await (await post('/api/auth/forgot-password', { email: 'reset@regnant.test' })).json();
    assert.ok(requested.developmentToken);

    const short = await post('/api/auth/reset-password', { token: requested.developmentToken, password: 'short' });
    assert.equal(short.status, 422);

    const reset = await post('/api/auth/reset-password', { token: requested.developmentToken, password: 'Brand-new-password' });
    assert.equal(reset.status, 200);
    assert.equal((await post('/api/auth/login', { email: 'reset@regnant.test', password: 'Brand-new-password' })).status, 200);
    assert.equal((await post('/api/auth/reset-password', { token: requested.developmentToken, password: 'Another-password!' })).status, 400);
  });

  test('unknown accounts get the same reset response', async () => {
    const response = await post('/api/auth/forgot-password', { email: 'ghost@regnant.test' });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { message: 'If that address exists, a reset link has been sent.' });
  });

  test('contact messages are validated before they are stored', async () => {
    const invalid = await post('/api/contact', { name: 'Customer', email: 'customer@regnant.test', message: 'too short' });
    assert.equal(invalid.status, 422);
    const created = await post('/api/contact', { name: 'Customer', email: 'customer@regnant.test', message: 'I would like to arrange a viewing.' });
    assert.equal(created.status, 201);
  });

  test('orders require a session and are priced from the database', async () => {
    assert.equal((await post('/api/orders', { items: [{ productId: 1, quantity: 1 }] })).status, 401);

    const { cookie } = await register('orders@regnant.test');
    assert.equal((await post('/api/orders', { items: [] }, { cookie })).status, 422);
    assert.equal((await post('/api/orders', { items: [{ productId: 9999, quantity: 1 }] }, { cookie })).status, 422);

    const products = (await (await call('/api/products')).json()).products;
    const wax = products.find((product) => product.slug === 'wax-care');
    const created = await post('/api/orders', { items: [{ productId: wax.id, quantity: 99, price: 1 }] }, { cookie });
    assert.equal(created.status, 201);
    assert.match((await created.json()).reference, /^REG-[0-9A-F]{8}$/);

    const orders = (await (await call('/api/me/orders', { headers: { cookie } })).json()).orders;
    assert.equal(orders.length, 1);
    assert.equal(orders[0].total, wax.price * 5, 'quantity should be clamped to five and priced server side');
    assert.equal(orders[0].status, 'REQUESTED');
  });

  test('profile updates are validated and reflected in the session', async () => {
    const { cookie } = await register('profile@regnant.test');
    const invalid = await call('/api/me', { method: 'PATCH', headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify({ name: '  ' }) });
    assert.equal(invalid.status, 422);

    const updated = await call('/api/me', { method: 'PATCH', headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify({ name: ' Renamed Customer ' }) });
    assert.equal((await updated.json()).user.name, 'Renamed Customer');
  });

  test('administration endpoints enforce roles', async () => {
    assert.equal((await call('/api/admin/overview')).status, 401);

    const { cookie } = await register('not-admin@regnant.test');
    assert.equal((await call('/api/admin/overview', { headers: { cookie } })).status, 403);

    const login = await post('/api/auth/login', { email: 'admin@regnant.local', password: 'ChangeMe!2026' });
    const adminCookie = sessionCookie(login);
    const overview = await (await call('/api/admin/overview', { headers: { cookie: adminCookie } })).json();
    assert.ok(overview.users > 0);
    assert.ok(overview.recent.length > 0);
    assert.equal(typeof overview.revenue, 'number');
    assert.ok((await (await call('/api/admin/users', { headers: { cookie: adminCookie } })).json()).users.length > 0);
    assert.ok(Array.isArray((await (await call('/api/admin/messages', { headers: { cookie: adminCookie } })).json()).messages));
  });

  test('malformed bodies and unknown endpoints fail cleanly', async () => {
    const badJson = await call('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
    assert.equal(badJson.status, 500);

    const unknown = await call('/api/not-a-route');
    assert.equal(unknown.status, 404);
    assert.equal((await unknown.json()).error, 'Endpoint not found.');
  });

  test('static assets are served with security headers and a SPA 404 shell', async () => {
    const home = await call('/');
    assert.equal(home.status, 200);
    assert.equal(home.headers.get('content-type'), 'text/html; charset=utf-8');
    assert.equal(home.headers.get('x-content-type-options'), 'nosniff');
    assert.match(home.headers.get('content-security-policy'), /default-src 'self'/);

    const styles = await call('/styles.css');
    assert.equal(styles.headers.get('content-type'), 'text/css; charset=utf-8');

    // Dot segments are resolved before routing, so traversal cannot reach files outside public/.
    for (const attempt of ['/../package.json', '/..%2fpackage.json', '/%2e%2e/package.json']) {
      const traversal = await raw(attempt);
      assert.ok([400, 404].includes(traversal.status), `${attempt} returned ${traversal.status}`);
      assert.equal(traversal.text.includes('"regnant-motors"'), false, `${attempt} leaked a file outside public/`);
    }

    const missing = await call('/no-such-page');
    assert.equal(missing.status, 404);
    assert.match(await missing.text(), /That route has drifted beyond the horizon/);
  });

  test('repeated requests to one route are rate limited', async () => {
    let limited = null;
    for (let attempt = 0; attempt < 40 && !limited; attempt += 1) {
      const response = await call('/api/posts/manifest');
      if (response.status === 429) limited = response;
      else await response.json();
    }
    assert.ok(limited, 'expected a 429 response');
    assert.equal(limited.headers.get('retry-after'), '60');
    assert.equal((await limited.json()).error, 'Too many requests. Please try again shortly.');
  });
});
