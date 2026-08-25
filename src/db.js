const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');
const { hashPassword } = require('./auth');

function openDatabase(file) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'USER' CHECK(role IN ('USER','EDITOR','ADMIN','SUPER_ADMIN')),
      verified_at TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
    CREATE TABLE IF NOT EXISTS password_resets (token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, name TEXT NOT NULL, category TEXT NOT NULL, price INTEGER NOT NULL,
      description TEXT NOT NULL, specs TEXT NOT NULL DEFAULT '[]', featured INTEGER NOT NULL DEFAULT 0, active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY, reference TEXT NOT NULL UNIQUE, user_id INTEGER REFERENCES users(id), customer_name TEXT NOT NULL, email TEXT NOT NULL,
      total INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'REQUESTED', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS order_items (id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE, product_id INTEGER REFERENCES products(id), name TEXT NOT NULL, unit_price INTEGER NOT NULL, quantity INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS contact_messages (id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'NEW', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
    CREATE TABLE IF NOT EXISTS posts (id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, title TEXT NOT NULL, excerpt TEXT NOT NULL, body TEXT NOT NULL, published_at TEXT, author_id INTEGER REFERENCES users(id));
    CREATE TABLE IF NOT EXISTS activity_log (id INTEGER PRIMARY KEY, user_id INTEGER REFERENCES users(id), action TEXT NOT NULL, target TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
  `);
  seed(db);
  return db;
}

function seed(db) {
  const email = process.env.DEV_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.DEV_ADMIN_PASSWORD;
  const validEmail = email?.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (process.env.NODE_ENV !== 'production' && validEmail && password?.length >= 10 && password.length <= 128 && !db.prepare('SELECT id FROM users WHERE email = ?').get(email)) {
    db.prepare('INSERT INTO users(name,email,password_hash,role,verified_at) VALUES(?,?,?,?,?)').run('Regnant Administrator', email, hashPassword(password), 'SUPER_ADMIN', new Date().toISOString());
  }
  if (db.prepare('SELECT COUNT(*) AS count FROM products').get().count) return;
  const insert = db.prepare('INSERT INTO products(slug,name,category,price,description,specs,featured) VALUES(?,?,?,?,?,?,?)');
  [
    ['luxury-sedan','Aurelia Sedan','Vehicle',78000,'A considered grand-tourer concept built for the long way home.','["Electric grand touring","610 km estimated range","Hand-finished cabin"]',1],
    ['grand-suv','Obsidian Grand SUV','Vehicle',96000,'A composed, spacious flagship for every horizon.','["All-wheel drive","Three-row comfort","Adaptive terrain system"]',1],
    ['performance-upgrade','Velocity Atelier','Service',1850,'A tailored performance and handling consultation.','["Chassis analysis","Bespoke calibration","Workshop briefing"]',0],
    ['signature-wheel-pack','Signature Wheel Set','Accessory',4200,'Forged wheel set with an architectural, weight-conscious profile.','["21-inch forged alloy","Four-piece set","Concierge fitment"]',0],
    ['leather-interior','Atelier Interior','Service',6200,'Materials, colour, and finish selected around your way of travelling.','["Natural-fibre options","Personalised palette","Craft review"]',0],
    ['wax-care','Ritual Care Kit','Accessory',180,'A considered maintenance kit for a brilliant finish.','["Low-water formulation","Microfibre set","Concierge guide"]',0]
  ].forEach((row) => insert.run(...row));
}

module.exports = { openDatabase };
