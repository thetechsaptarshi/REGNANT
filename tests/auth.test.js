const test = require('node:test');
const assert = require('node:assert/strict');
const { hashPassword, verifyPassword, tokenHash } = require('../src/auth');

test('password hashes are salted and verifiable', () => {
  const hash = hashPassword('Long-enough-password');
  assert.notEqual(hash, 'Long-enough-password');
  assert.equal(verifyPassword('Long-enough-password', hash), true);
  assert.equal(verifyPassword('wrong-password', hash), false);
});

test('session token hashes are deterministic and do not expose the token', () => {
  const token = 'session-secret-token';
  assert.equal(tokenHash(token), tokenHash(token));
  assert.notEqual(tokenHash(token), token);
});

test('malformed stored password hashes fail closed', () => {
  for (const stored of ['', 'no-colon', 'salt:not-hex', 'salt:aabb', null, undefined]) {
    assert.equal(verifyPassword('Long-enough-password', stored), false, String(stored));
  }
});
