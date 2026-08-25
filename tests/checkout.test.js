const test = require('node:test');
const assert = require('node:assert/strict');
const { loadBrowserScript } = require('./helpers/browser-sandbox');

const ELEMENT_IDS = ['country-code', 'mobile-number', 'country-hint', 'delivery-country', 'email-id', 'gift-wrap'];

function loadCheckout(storage) {
  const loaded = loadBrowserScript('checkout.js', { elementIds: ELEMENT_IDS, storage, expose: ['filledCart', 'countryCatalog'] });
  return { ...loaded, checkout: loaded.sandbox };
}

test('the country select is populated and defaults to India', () => {
  const { checkout, document } = loadCheckout();
  checkout.populateCountrySelect();

  const select = document.getElementById('country-code');
  assert.match(select.innerHTML, /<option value="IN" selected>India \(\+91\)<\/option>/);
  assert.ok(select.innerHTML.includes('<option value="US"'));
  assert.equal(select.value, 'IN');
});

test('an unknown or empty country falls back to the Indian profile', () => {
  const { checkout, document } = loadCheckout();
  const select = document.getElementById('country-code');

  assert.equal(checkout.getCurrentCountryProfile().code, 'IN');
  select.value = 'ZZ';
  assert.equal(checkout.getCurrentCountryProfile().code, 'IN');
  select.value = 'JP';
  assert.equal(checkout.getCurrentCountryProfile().dialCode, '+81');
});

test('currency is rendered in rupees with two decimals', () => {
  const { checkout } = loadCheckout();
  assert.equal(checkout.formatCurrency(1038.4), '₹1038.40');
  assert.equal(checkout.formatCurrency(0), '₹0.00');
  assert.equal(checkout.formatCurrency('50'), '₹50.00');
});

test('country formatting trims non-digits and applies the country hint', () => {
  const { checkout, document } = loadCheckout();
  document.getElementById('country-code').value = 'IN';
  const mobile = document.getElementById('mobile-number');
  mobile.value = '(98765) 43210-999';

  checkout.updateCountryFormatting();

  assert.equal(mobile.value, '9876543210');
  assert.equal(mobile.placeholder, '+91 9876543210');
  assert.equal(mobile.getAttribute('maxlength'), '10');
  assert.equal(mobile.getAttribute('inputmode'), 'numeric');
  assert.equal(document.getElementById('country-hint').textContent, 'Use international formatting for India: +91 and 10-10 digits.');
  assert.equal(document.getElementById('delivery-country').value, 'India');
});

test('validation accepts a well formed email and country specific mobile length', () => {
  const { checkout, document } = loadCheckout();
  document.getElementById('country-code').value = 'IN';
  document.getElementById('email-id').value = '  owner@regnant.local  ';
  document.getElementById('mobile-number').value = '98765 43210';

  const result = checkout.validateForm();

  assert.deepEqual(
    { emailOk: result.emailOk, mobileOk: result.mobileOk, countryCode: result.countryCode },
    { emailOk: true, mobileOk: true, countryCode: 'IN' }
  );
});

test('validation rejects malformed emails and out-of-range mobile numbers', () => {
  const { checkout, document } = loadCheckout();
  document.getElementById('country-code').value = 'IN';
  const email = document.getElementById('email-id');
  const mobile = document.getElementById('mobile-number');

  for (const invalid of ['owner', 'owner@regnant', 'owner regnant.local', '@regnant.local', '']) {
    email.value = invalid;
    mobile.value = '9876543210';
    assert.equal(checkout.validateForm().emailOk, false, `expected ${invalid} to be rejected`);
  }

  email.value = 'owner@regnant.local';
  for (const invalid of ['987654321', '98765432101', '']) {
    mobile.value = invalid;
    assert.equal(checkout.validateForm().mobileOk, false, `expected ${invalid} to be rejected`);
  }
});

test('mobile length rules follow the selected country', () => {
  const { checkout, document } = loadCheckout();
  document.getElementById('email-id').value = 'owner@regnant.local';
  document.getElementById('mobile-number').value = '4123456';

  document.getElementById('country-code').value = 'AW';
  assert.equal(checkout.validateForm().mobileOk, true);

  document.getElementById('country-code').value = 'IN';
  assert.equal(checkout.validateForm().mobileOk, false);
});

test('base64 helpers round trip binary payloads', () => {
  const { checkout } = loadCheckout();
  const bytes = new Uint8Array([0, 1, 65, 128, 254, 255]);
  const encoded = checkout.encodeBase64(bytes);

  assert.equal(encoded, 'AAFBgP7/');
  assert.deepEqual(Array.from(checkout.decodeBase64(encoded)), Array.from(bytes));
  assert.equal(checkout.encodeBase64(new Uint8Array([])), '');
});

test('the cart falls back to the sample selection when storage is empty or corrupt', () => {
  for (const storage of [{}, { 'regnant-cart': 'not json' }, { 'regnant-cart': '[]' }]) {
    const { exposed } = loadCheckout(storage);
    assert.deepEqual(structuredClone(exposed.filledCart), [
      { name: 'Signature Shine Wax', price: 50, quantity: 1 },
      { name: 'Luxury Sedan Package', price: 780, quantity: 1 }
    ]);
  }
});

test('a saved cart is used when present in storage', () => {
  const saved = [{ name: 'Ritual Care Kit', price: 180, quantity: 3 }];
  const { exposed } = loadCheckout({ 'regnant-cart': JSON.stringify(saved) });
  assert.deepEqual(exposed.filledCart, saved);
});

test('every country profile has a usable dial code and digit range', () => {
  const { exposed } = loadCheckout();
  const codes = new Set();
  for (const country of exposed.countryCatalog) {
    assert.match(country.code, /^[A-Z]{2}$/);
    assert.match(country.dialCode, /^\+\d{1,4}$/);
    assert.ok(country.minLength <= country.maxLength, `${country.code} has an inverted digit range`);
    assert.match(country.example, /^\d+$/);
    assert.ok(country.example.length <= country.maxLength, `${country.code} example exceeds maxLength`);
    assert.equal(codes.has(country.code), false, `duplicate country ${country.code}`);
    codes.add(country.code);
  }
});
