const test = require('node:test');
const assert = require('node:assert/strict');
const { hashPassword, verifyPassword, createToken, tokenHash, expiresAt, cookie } = require('../src/auth');

test('password hashes are salted and verifiable', () => {
  const hash = hashPassword('Long-enough-password');
  assert.notEqual(hash, 'Long-enough-password');
  assert.equal(verifyPassword('Long-enough-password', hash), true);
  assert.equal(verifyPassword('wrong-password', hash), false);
});

test('the same password produces a different hash on every call', () => {
  assert.notEqual(hashPassword('Long-enough-password'), hashPassword('Long-enough-password'));
});

test('hashes are stored as salt and derived key', () => {
  const [salt, derived] = hashPassword('Long-enough-password', 'fixed-salt').split(':');
  assert.equal(salt, 'fixed-salt');
  assert.equal(derived.length, 128);
  assert.equal(hashPassword('Long-enough-password', 'fixed-salt'), `fixed-salt:${derived}`);
});

test('malformed stored hashes are rejected instead of throwing', () => {
  assert.equal(verifyPassword('Long-enough-password', 'no-separator'), false);
  assert.equal(verifyPassword('Long-enough-password', ''), false);
  assert.equal(verifyPassword('Long-enough-password', 'salt:'), false);
  assert.equal(verifyPassword('Long-enough-password', undefined), false);
});

test('session token hashes are deterministic and do not expose the token', () => {
  const token = 'session-secret-token';
  assert.equal(tokenHash(token), tokenHash(token));
  assert.notEqual(tokenHash(token), token);
});

test('token hashes are hex digests and differ per token', () => {
  assert.match(tokenHash('a-token'), /^[0-9a-f]{64}$/);
  assert.notEqual(tokenHash('a-token'), tokenHash('another-token'));
});

test('created tokens are unique and URL safe', () => {
  const tokens = new Set(Array.from({ length: 50 }, createToken));
  assert.equal(tokens.size, 50);
  for (const token of tokens) assert.match(token, /^[A-Za-z0-9_-]+$/);
});

test('expiry timestamps are ISO strings in the future', () => {
  const raw = expiresAt(1);
  const oneDay = new Date(raw);
  assert.equal(oneDay.toISOString(), raw);
  const offset = oneDay.getTime() - Date.now();
  assert.ok(offset > 864e5 - 5000 && offset <= 864e5, `unexpected offset ${offset}`);
  assert.ok(new Date(expiresAt()).getTime() > oneDay.getTime());
});

test('negative expiry produces an already expired timestamp', () => {
  assert.ok(new Date(expiresAt(-1)).getTime() < Date.now());
});

test('session cookies are locked down by default', () => {
  const value = cookie('regnant_session', 'token value/&');
  assert.equal(value, 'regnant_session=token%20value%2F%26; Path=/; HttpOnly; SameSite=Lax');
});

test('cookie options add Secure and Max-Age', () => {
  assert.equal(
    cookie('regnant_session', 'token', { secure: true, maxAge: 604800 }),
    'regnant_session=token; Path=/; HttpOnly; SameSite=Lax; Secure; Max-Age=604800'
  );
});

test('expiring a cookie sets Max-Age to zero', () => {
  const value = cookie('regnant_session', '', { expire: true });
  assert.match(value, /; Max-Age=0$/);
});
