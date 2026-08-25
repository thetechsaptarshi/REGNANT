const test = require('node:test');
const assert = require('node:assert/strict');
const { deserializeProduct } = require('../src/products');
const { normalizeText, normalizeEmail, validEmail, hasMinimumLength } = require('../src/validation');

test('input utilities normalize and validate shared form fields', () => {
  assert.equal(normalizeText('  Regnant Motors  '), 'Regnant Motors');
  assert.equal(normalizeEmail('  Concierge@Regnant.Example  '), 'concierge@regnant.example');
  assert.equal(validEmail('concierge@regnant.example'), true);
  assert.equal(validEmail('invalid-address'), false);
  assert.equal(hasMinimumLength('1234567890', 10), true);
  assert.equal(hasMinimumLength('short', 10), false);
});

test('product utility deserializes database rows consistently', () => {
  const row = { id: 1, name: 'Aurelia Sedan', specs: '["Electric grand touring"]' };
  assert.deepEqual(deserializeProduct(row), {
    id: 1,
    name: 'Aurelia Sedan',
    specs: ['Electric grand touring']
  });
  assert.equal(deserializeProduct(undefined), null);
});
