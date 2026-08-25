const test = require('node:test');
const assert = require('node:assert/strict');
const { loadBrowserScript } = require('./helpers/browser-sandbox');

function pricing(cart, country, giftWrap) {
  const { sandbox } = loadBrowserScript('billing_system/server_tax_engine.js');
  return sandbox.calculateSecurePricing(cart, country, giftWrap);
}

const round = (value) => Math.round(value * 100) / 100;

const cart = [
  { name: 'Signature Shine Wax', price: 50, quantity: 2 },
  { name: 'Luxury Sedan Package', price: 780, quantity: 1 }
];

test('the engine is published on the global scope', () => {
  const { sandbox } = loadBrowserScript('billing_system/server_tax_engine.js');
  assert.equal(typeof sandbox.calculateSecurePricing, 'function');
});

test('Indian carts are split into equal CGST and SGST components', () => {
  const result = pricing(cart, 'IN', false);
  assert.equal(result.baseTotal, 880);
  assert.equal(result.cgst, 79.2);
  assert.equal(result.sgst, 79.2);
  assert.equal(result.stateTax, 0);
  assert.equal(result.taxType, 'GST');
  assert.equal(result.finalTotal, 1038.4);
});

test('sales tax and consumption tax countries use a single state tax', () => {
  const us = pricing(cart, 'US', false);
  assert.equal(us.cgst, 0);
  assert.equal(us.sgst, 0);
  assert.equal(round(us.stateTax), 72.6);
  assert.equal(us.taxType, 'Sales Tax');
  assert.equal(round(us.finalTotal), 952.6);

  const jp = pricing(cart, 'JP', false);
  assert.equal(round(jp.stateTax), 88);
  assert.equal(jp.taxType, 'Consumption Tax');
  assert.equal(round(jp.finalTotal), 968);
});

test('country codes are normalised and unknown countries fall back to India', () => {
  const amounts = ({ baseTotal, cgst, sgst, stateTax, finalTotal, taxType }) => ({ baseTotal, cgst, sgst, stateTax, finalTotal, taxType });
  const lowercase = amounts(pricing(cart, 'in', false));
  assert.deepEqual(amounts(pricing(cart, 'ZZ', false)), lowercase);
  assert.deepEqual(amounts(pricing(cart, undefined, false)), lowercase);
  assert.equal(lowercase.taxType, 'GST');
});

test('gift wrapping is charged per cart line, not per unit', () => {
  const result = pricing(cart, 'IN', true);
  assert.equal(result.giftWrapFee, 100);
  assert.equal(result.finalTotal, 1138.4);
  assert.equal(pricing(cart, 'IN', false).giftWrapFee, 0);
  assert.equal(pricing([], 'IN', true).giftWrapFee, 0);
});

test('missing prices and quantities are treated as zero and one', () => {
  const result = pricing([{ name: 'No price' }, { name: 'No quantity', price: 100 }], 'IN', false);
  assert.equal(result.baseTotal, 100);
});

test('empty carts price to zero', () => {
  const result = pricing([], 'IN', false);
  assert.deepEqual(
    { base: result.baseTotal, cgst: result.cgst, sgst: result.sgst, total: result.finalTotal },
    { base: 0, cgst: 0, sgst: 0, total: 0 }
  );
});

test('the returned catalogue exposes tax metadata for every product', () => {
  const { productCatalog } = pricing(cart, 'IN', false);
  assert.ok(productCatalog.length > 0);
  for (const product of productCatalog) {
    assert.match(product.sku, /^REG-/);
    assert.match(product.hsnSacCode, /^\d{4}$/);
    assert.equal(typeof product.basePrice, 'number');
  }
});

test('the Oracle tax lookup embeds the normalised country code', () => {
  assert.equal(
    pricing(cart, 'us', false).oracleTaxQuery,
    "SELECT rate_percentage FROM regional_tax_rates WHERE country_code = 'US'"
  );
});
