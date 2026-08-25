const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeText(value) {
  return String(value || '').trim();
}

function normalizeEmail(value) {
  return normalizeText(value).toLowerCase();
}

function validEmail(value) {
  return EMAIL_PATTERN.test(normalizeEmail(value));
}

function hasMinimumLength(value, length) {
  return String(value || '').length >= length;
}

module.exports = { normalizeText, normalizeEmail, validEmail, hasMinimumLength };
