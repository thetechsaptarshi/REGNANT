const crypto = require('node:crypto');

const SESSION_DAYS = 7;

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = String(stored).split(':');
  if (!salt || !hash) return false;
  if (!/^[0-9a-f]{128}$/i.test(hash)) return false;
  try {
    const actual = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hash, 'hex');
    if (expected.length !== 64) return false;
    return crypto.timingSafeEqual(actual, expected);
  } catch (error) {
    console.error('Could not verify password hash', error);
    return false;
  }
}

function createToken() { return crypto.randomBytes(32).toString('base64url'); }
function tokenHash(token) { return crypto.createHash('sha256').update(token).digest('hex'); }
function expiresAt(days = SESSION_DAYS) { return new Date(Date.now() + days * 864e5).toISOString(); }

function cookie(name, value, options = {}) {
  const pieces = [`${name}=${encodeURIComponent(value)}`, 'Path=/', 'HttpOnly', 'SameSite=Lax'];
  if (options.secure) pieces.push('Secure');
  if (options.maxAge) pieces.push(`Max-Age=${options.maxAge}`);
  if (options.expire) pieces.push('Max-Age=0');
  return pieces.join('; ');
}

module.exports = { hashPassword, verifyPassword, createToken, tokenHash, expiresAt, cookie };
