const test = require('node:test');
const assert = require('node:assert/strict');
const { HttpError, safeJsonParse, isUniqueConstraintError } = require('../src/errors');

test('safeJsonParse returns parsed JSON or the fallback', () => {
  assert.deepEqual(safeJsonParse('{"ok":true}', [], 'test value'), { ok: true });
  assert.deepEqual(safeJsonParse('{oops', [], 'test value'), []);
});

test('isUniqueConstraintError recognizes SQLite unique violations', () => {
  assert.equal(isUniqueConstraintError({ code: 'SQLITE_CONSTRAINT_UNIQUE' }), true);
  assert.equal(isUniqueConstraintError(new Error('UNIQUE constraint failed: users.email')), true);
  assert.equal(isUniqueConstraintError(new Error('database is locked')), false);
});

test('HttpError carries an exposed status and message', () => {
  const error = new HttpError(422, 'Invalid input.');
  assert.equal(error.status, 422);
  assert.equal(error.message, 'Invalid input.');
  assert.equal(error.expose, true);
  assert.equal(error.name, 'HttpError');
});
