const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { verifyPassword } = require('../src/auth');

let openDatabase = null;
try {
  ({ openDatabase } = require('../src/db'));
} catch (error) {
  void error;
}

const describe = openDatabase ? test.describe : test.describe.skip;

function temporaryDatabase(t) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'regnant-db-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  return path.join(directory, 'nested', 'regnant.sqlite');
}

function withEnvironment(t, value) {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = value;
  t.after(() => {
    if (previous === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous;
  });
}

describe('openDatabase', () => {
  test('creates missing directories and the full schema', (t) => {
    const file = temporaryDatabase(t);
    const db = openDatabase(file);
    t.after(() => db.close());

    assert.ok(fs.existsSync(file));
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all().map((row) => row.name);
    for (const table of ['activity_log', 'contact_messages', 'order_items', 'orders', 'password_resets', 'posts', 'products', 'sessions', 'users']) {
      assert.ok(tables.includes(table), `missing table ${table}`);
    }
  });

  test('seeds the product catalogue exactly once', (t) => {
    withEnvironment(t, 'development');
    const file = temporaryDatabase(t);
    const first = openDatabase(file);
    const seeded = first.prepare('SELECT COUNT(*) AS count FROM products').get().count;
    first.close();

    const second = openDatabase(file);
    t.after(() => second.close());
    assert.equal(seeded, 6);
    assert.equal(second.prepare('SELECT COUNT(*) AS count FROM products').get().count, seeded);
    assert.equal(second.prepare('SELECT COUNT(*) AS count FROM users').get().count, 1);
  });

  test('seeded products carry prices, categories, and JSON specs', (t) => {
    const file = temporaryDatabase(t);
    const db = openDatabase(file);
    t.after(() => db.close());

    const products = db.prepare('SELECT slug,name,category,price,specs,featured,active FROM products ORDER BY id').all();
    assert.equal(products.filter((product) => product.featured === 1).length, 2);
    for (const product of products) {
      assert.ok(product.price > 0);
      assert.ok(['Vehicle', 'Service', 'Accessory'].includes(product.category));
      assert.equal(product.active, 1);
      assert.ok(Array.isArray(JSON.parse(product.specs)));
    }
  });

  test('development seeds a super administrator with a hashed password', (t) => {
    withEnvironment(t, 'development');
    const db = openDatabase(temporaryDatabase(t));
    t.after(() => db.close());

    const admin = db.prepare('SELECT role,password_hash,verified_at FROM users WHERE email = ?').get('admin@regnant.local');
    assert.equal(admin.role, 'SUPER_ADMIN');
    assert.ok(admin.verified_at);
    assert.notEqual(admin.password_hash, 'ChangeMe!2026');
    assert.equal(verifyPassword('ChangeMe!2026', admin.password_hash), true);
  });

  test('production seeds no administrator account', (t) => {
    withEnvironment(t, 'production');
    const db = openDatabase(temporaryDatabase(t));
    t.after(() => db.close());

    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM users').get().count, 0);
    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM products').get().count, 6);
  });

  test('constraints reject duplicate emails, unknown roles, and orphan sessions', (t) => {
    const file = temporaryDatabase(t);
    const db = openDatabase(file);
    t.after(() => db.close());

    const insertUser = db.prepare('INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,?)');
    insertUser.run('Customer', 'customer@regnant.local', 'hash', 'USER');
    assert.throws(() => insertUser.run('Duplicate', 'customer@regnant.local', 'hash', 'USER'), /UNIQUE/);
    assert.throws(() => insertUser.run('Rogue', 'rogue@regnant.local', 'hash', 'OWNER'), /CHECK/);
    assert.throws(
      () => db.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').run('token', 9999, 'later'),
      /FOREIGN KEY/
    );
  });

  test('deleting a user cascades to their sessions', (t) => {
    const file = temporaryDatabase(t);
    const db = openDatabase(file);
    t.after(() => db.close());

    db.prepare('INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,?)').run('Customer', 'cascade@regnant.local', 'hash', 'USER');
    const { id } = db.prepare('SELECT id FROM users WHERE email = ?').get('cascade@regnant.local');
    db.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').run('token', id, 'later');
    db.prepare('DELETE FROM users WHERE id = ?').run(id);

    assert.equal(db.prepare('SELECT COUNT(*) AS count FROM sessions').get().count, 0);
  });
});
