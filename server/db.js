const fs = require('fs');
const { fixPositions } = require('./utils/mandiPositions');
const { isProduction } = require('./utils/security');
const path = require('path');
const mysql = require('mysql2/promise');
const initSqlJs = require('sql.js');

const SQLITE_PATH =
  process.env.SQLITE_PATH ||
  (process.env.VERCEL ? '/tmp/agriqueue.db' : path.join(__dirname, 'agriqueue.db'));

let pool = null;
let sqliteDb = null;
let initPromise = null;

const DEFAULT_SEEDS = [
  ['Golden Wheat Seeds', 'Kisan Gold', 1200, 1400, 4.9, '4.2K', 50, 'https://placehold.co/300x200/2D6A4F/FFF?text=Golden+Wheat+Seeds', 'High-yield drought-resistant wheat variant perfect for dry regions.', '100% Organic', JSON.stringify(['Drought Resistant', 'High Yield', 'Fast Growth'])],
  ['Basmati Royal Rice', 'Heritage Seeds', 1800, 2000, 4.8, '12K', 40, 'https://placehold.co/300x200/2D6A4F/FFF?text=Basmati+Royal+Rice', 'Premium aromatic basmati rice seeds. Export quality grain length.', '', JSON.stringify(['Aromatic', 'Long Grain', 'Premium'])],
  ['Hybrid Tomato F1', 'AgriTech', 450, 500, 4.6, '2.1K', 100, 'https://placehold.co/300x200/2D6A4F/FFF?text=Hybrid+Tomato+F1', 'Disease-resistant hybrid tomato seeds suitable for greenhouse farming.', '100% Organic', JSON.stringify(['Disease Resistant', 'High Shelf Life'])],
  ['Bt Cotton Bollgard', 'Monsanto (Generic)', 800, 950, 4.7, '3.5K', 150, 'https://placehold.co/300x200/2D6A4F/FFF?text=Bt+Cotton+Bollgard', 'Genetically modified cotton seeds resistant to bollworms.', '', JSON.stringify(['Pest Resistant', 'High Fiber'])],
  ['Mustard Gold 99', 'Desi Seeds', 600, 700, 4.5, '1.8K', 80, 'https://placehold.co/300x200/2D6A4F/FFF?text=Mustard+Gold+99', 'High oil content mustard seeds. Traditional flavor with modern yield.', '100% Organic', JSON.stringify(['High Oil %', 'Hardy Crop'])],
  ['Soybean Super Protein', 'NutriFarm', 2200, 2500, 4.8, '5.6K', 60, 'https://placehold.co/300x200/2D6A4F/FFF?text=Soybean+Super+Protein', 'Protein-rich soybean variety. Great for soil nitrogen fixation.', '100% Organic', JSON.stringify(['Nitrogen Fixer', 'Protein Rich'])],
  ['Kharif Maize Hybrid', 'Kisan Gold', 700, 850, 4.3, '1.2K', 120, 'https://placehold.co/300x200/2D6A4F/FFF?text=Kharif+Maize+Hybrid', 'Fast-growing maize suitable for Kharif season planting.', '', JSON.stringify(['Fast Growth', 'Sturdy Stalks'])],
  ['Groundnut Bold 44', 'Heritage Seeds', 1500, 1750, 4.6, '2.9K', 45, 'https://placehold.co/300x200/2D6A4F/FFF?text=Groundnut+Bold+44', 'High oil yielding groundnut seeds. Best for sandy loam soil.', 'Top Seller', JSON.stringify(['High Yield', 'Oil Rich'])],
  ['Sugarcane Setts CO-0238', 'SugarCo', 2500, 2800, 4.4, '800', 30, 'https://placehold.co/300x200/2D6A4F/FFF?text=Sugarcane+Setts+CO-0238', 'High sugar recovery variety. Disease free tissue culture setts.', '', JSON.stringify(['High Recovery', 'Disease Free'])],
  ['Turmeric Seed Rhizomes', 'SpiceFarm', 950, 1100, 4.7, '3.1K', 75, 'https://placehold.co/300x200/2D6A4F/FFF?text=Turmeric+Seed+Rhizomes', 'High curcumin content turmeric rhizomes. Organic certified.', '100% Organic', JSON.stringify(['High Curcumin', 'Medicinal'])],
  ['Jowar (Sorghum) Pro', 'Desi Seeds', 400, 500, 4.2, '1.5K', 200, 'https://placehold.co/300x200/2D6A4F/FFF?text=Jowar+(Sorghum)+Pro', 'Dual purpose sorghum for grain and fodder. Highly drought tolerant.', '', JSON.stringify(['Drought Tolerant', 'Dual Purpose'])],
  ['Onion Red Nashik', 'AgriTech', 1100, 1300, 4.8, '6.7K', 90, 'https://placehold.co/300x200/2D6A4F/FFF?text=Onion+Red+Nashik', 'Classic pungent red onion seeds with excellent storage life.', 'Top Rated', JSON.stringify(['High Shelf Life', 'Pungent'])],
  ['Chilli Teja Guntur', 'SpiceFarm', 1800, 2100, 4.9, '15K', 20, 'https://placehold.co/300x200/2D6A4F/FFF?text=Chilli+Teja+Guntur', 'Extremely spicy red chilli seeds. Premium export quality.', 'Bestseller', JSON.stringify(['High Pungency', 'Export Quality'])],
  ['Potato Seed Tubers', 'NutriFarm', 1300, 1500, 4.4, '2.3K', 60, 'https://placehold.co/300x200/2D6A4F/FFF?text=Potato+Seed+Tubers', 'Disease-free potato tubers for uniform and high yield.', '', JSON.stringify(['Uniform Yield', 'Disease Free'])],
  ['Cabbage Green F1', 'AgriTech', 350, 450, 4.5, '1.1K', 150, 'https://placehold.co/300x200/2D6A4F/FFF?text=Cabbage+Green+F1', 'Compact and heavy cabbage heads. Resistant to black rot.', '100% Organic', JSON.stringify(['Black Rot Resistant', 'Compact Head'])],
  ['Carrot Kuroda', 'Heritage Seeds', 400, 500, 4.3, '900', 100, 'https://placehold.co/300x200/2D6A4F/FFF?text=Carrot+Kuroda', 'Deep orange, sweet and tender carrots. High market demand.', '', JSON.stringify(['Sweet Taste', 'High Demand'])],
  ['Spinach All Green', 'Kisan Gold', 250, 300, 4.6, '3.4K', 250, 'https://placehold.co/300x200/2D6A4F/FFF?text=Spinach+All+Green', 'Fast growing leafy spinach. Rich in iron and vitamins.', '100% Organic', JSON.stringify(['Fast Growth', 'Iron Rich'])],
  ['Okra (Bhindi) Hybrid', 'AgriTech', 500, 600, 4.4, '2.8K', 130, 'https://placehold.co/300x200/2D6A4F/FFF?text=Okra+(Bhindi)+Hybrid', 'Dark green, tender okra. Resistant to Yellow Vein Mosaic Virus.', '', JSON.stringify(['YVMV Resistant', 'Tender'])]
];

function saveSqlite() {
  if (!sqliteDb) return;
  try {
    const data = sqliteDb.export();
    fs.writeFileSync(SQLITE_PATH, Buffer.from(data));
  } catch (err) {
    console.warn(`Could not persist SQLite file at ${SQLITE_PATH}: ${err.message}`);
  }
}

async function initSqlite() {
  const wasmPath = require.resolve('sql.js/dist/sql-wasm.wasm');
  const SQL = await initSqlJs({ locateFile: () => wasmPath });
  if (fs.existsSync(SQLITE_PATH)) {
    sqliteDb = new SQL.Database(fs.readFileSync(SQLITE_PATH));
  } else {
    sqliteDb = new SQL.Database();
  }

  sqliteDb.run('PRAGMA foreign_keys = ON');

  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS farmers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      mobile TEXT UNIQUE NOT NULL,
      aadhaar_hash TEXT,
      farmer_id TEXT UNIQUE,
      village TEXT,
      district TEXT,
      state TEXT DEFAULT 'Telangana',
      land_size REAL DEFAULT 0,
      crop_types TEXT DEFAULT '[]',
      preferred_language TEXT DEFAULT 'en',
      notification_prefs TEXT DEFAULT '{"sms":true,"whatsapp":true,"push":true}',
      password_hash TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS procurement_centers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      address TEXT,
      district TEXT,
      state TEXT DEFAULT 'Telangana',
      location_lat REAL NOT NULL,
      location_lng REAL NOT NULL,
      capacity_per_slot INTEGER DEFAULT 20,
      operating_hours TEXT DEFAULT '08:00-17:00',
      crops_accepted TEXT DEFAULT '[]',
      active_counters INTEGER DEFAULT 2,
      is_open INTEGER DEFAULT 1,
      avg_processing_minutes REAL DEFAULT 8.0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      farmer_id INTEGER NOT NULL,
      center_id INTEGER NOT NULL,
      slot_date TEXT NOT NULL,
      slot_time TEXT NOT NULL,
      crop_type TEXT,
      estimated_quantity REAL,
      status TEXT DEFAULT 'booked',
      queue_position INTEGER,
      token_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (farmer_id) REFERENCES farmers(id),
      FOREIGN KEY (center_id) REFERENCES procurement_centers(id)
    )
  `);
  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER NOT NULL UNIQUE,
      token_code TEXT UNIQUE NOT NULL,
      qr_data TEXT,
      issued_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      scanned_at DATETIME,
      status TEXT DEFAULT 'active',
      FOREIGN KEY (booking_id) REFERENCES bookings(id)
    )
  `);
  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      farmer_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      channel TEXT DEFAULT 'in_app',
      title TEXT,
      message TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      status TEXT DEFAULT 'sent',
      FOREIGN KEY (farmer_id) REFERENCES farmers(id)
    )
  `);
  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS market_prices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      crop_name TEXT NOT NULL,
      crop_name_hi TEXT,
      crop_name_te TEXT,
      mandi_name TEXT NOT NULL,
      state TEXT,
      price_per_quintal REAL NOT NULL,
      msp REAL,
      unit TEXT DEFAULT 'INR/quintal',
      date_recorded TEXT DEFAULT (date('now')),
      trend TEXT DEFAULT 'stable'
    )
  `);
  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS schemes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      title_hi TEXT,
      title_te TEXT,
      description TEXT NOT NULL,
      description_hi TEXT,
      description_te TEXT,
      eligibility TEXT,
      eligibility_hi TEXT,
      eligibility_te TEXT,
      required_documents TEXT DEFAULT '[]',
      link TEXT,
      icon TEXT DEFAULT 'info',
      is_active INTEGER DEFAULT 1
    )
  `);
  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id INTEGER,
      actor_id INTEGER,
      actor_type TEXT DEFAULT 'farmer',
      details TEXT,
      ip_address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS seeds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      supplier TEXT NOT NULL,
      price REAL NOT NULL,
      mrp REAL NOT NULL,
      rating REAL,
      reviews TEXT,
      stock INTEGER DEFAULT 0,
      image TEXT,
      description TEXT,
      badge TEXT,
      tags TEXT
    )
  `);
  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS seed_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      farmer_id INTEGER NOT NULL,
      total_amount REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (farmer_id) REFERENCES farmers(id)
    )
  `);
  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS seed_order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      seed_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      price REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES seed_orders(id) ON DELETE CASCADE,
      FOREIGN KEY (seed_id) REFERENCES seeds(id)
    )
  `);
  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      farmer_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      payment_method TEXT,
      bank_name TEXT,
      transaction_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (order_id) REFERENCES seed_orders(id),
      FOREIGN KEY (farmer_id) REFERENCES farmers(id)
    )
  `);
  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS transport_bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      farmer_id INTEGER NOT NULL,
      vehicle_name TEXT NOT NULL,
      pickup_location TEXT NOT NULL,
      drop_location TEXT NOT NULL,
      booking_date DATETIME NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (farmer_id) REFERENCES farmers(id)
    )
  `);

  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS login_codes (
      mobile TEXT PRIMARY KEY,
      code_hash TEXT,
      attempts INTEGER DEFAULT 0,
      sent_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    )
  `);
  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS message_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER NOT NULL,
      audience TEXT NOT NULL,
      event TEXT NOT NULL,
      status TEXT NOT NULL,
      provider_sid TEXT,
      error_code TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (booking_id, audience, event)
    )
  `);
  sqliteDb.run('CREATE TABLE IF NOT EXISTS price_days (day TEXT PRIMARY KEY, data TEXT NOT NULL, saved_at TEXT NOT NULL)');
  // Databases made before WhatsApp alerts do not have this column yet.
  if (!sqliteAll('PRAGMA table_info(procurement_centers)').some((c) => c.name === 'whatsapp_number')) {
    sqliteDb.run('ALTER TABLE procurement_centers ADD COLUMN whatsapp_number TEXT');
  }

  const countRes = sqliteDb.exec('SELECT COUNT(*) as count FROM seeds');
  const seedCount = countRes[0]?.values[0]?.[0] || 0;
  if (seedCount < 15) {
    sqliteDb.run('DELETE FROM seeds');
    const stmt = sqliteDb.prepare(
      'INSERT INTO seeds (name, supplier, price, mrp, rating, reviews, stock, image, description, badge, tags) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    for (const s of DEFAULT_SEEDS) {
      stmt.run(s);
    }
    stmt.free();
  }

  if (sqliteAll('SELECT COUNT(*) as count FROM procurement_centers')[0].count === 0) {
    const { seed } = require('./seed');
    await seed({
      reset: false,
      skipConnect: true,
      runFn: async (sql, params = []) => {
        sqliteDb.run(sql, normalizeParams(params));
        const lastRes = sqliteDb.exec('SELECT last_insert_rowid() as id, changes() as changes');
        const row = lastRes[0]?.values[0] || [0, 0];
        return { lastInsertRowid: row[0], changes: row[1] };
      }
    });
  }

  await fixPositions(async (sql) => sqliteAll(sql), async (sql, params) => sqliteDb.run(sql, params));
  saveSqlite();
  console.log(`Using SQLite database: ${SQLITE_PATH}`);
  return sqliteDb;
}

function normalizeParams(params = []) {
  return params.map(p => (p === undefined ? null : p));
}

function sqliteAll(sql, params = []) {
  const stmt = sqliteDb.prepare(sql);
  stmt.bind(normalizeParams(params));
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

async function initMysql() {
  const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    port: Number(process.env.DB_PORT) || 3306,
    connectTimeout: process.env.DB_HOST && process.env.DB_HOST !== 'localhost' ? 10000 : 2000,
    dateStrings: true, // a visit on the 25th stays the 25th, whatever time zone the server is in
    ...(process.env.DB_SSL === 'true' && { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } }),
  };
  const database = process.env.DB_NAME || 'agriqueue';

  // First connect without database to create it if it doesn't exist
  const initialConnection = await mysql.createConnection(dbConfig);

  // Hosted databases often come ready-made, with a login that may not create another.
  try { await initialConnection.query(`CREATE DATABASE IF NOT EXISTS ${mysql.escapeId(database)}`); }
  catch (err) { console.warn(`Could not create database ${database}: ${err.code || err.message}`); }
  await initialConnection.end();

  // Now create the pool connected to the database
  pool = mysql.createPool({
    ...dbConfig,
    database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
  pool.on('connection', (conn) => conn.query("SET time_zone = '+00:00'")); // timestamps in UTC, as in SQLite

  // Create tables
  await pool.query(`
    CREATE TABLE IF NOT EXISTS farmers (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      mobile VARCHAR(20) UNIQUE NOT NULL,
      aadhaar_hash VARCHAR(255),
      farmer_id VARCHAR(50) UNIQUE,
      village VARCHAR(100),
      district VARCHAR(100),
      state VARCHAR(100) DEFAULT 'Telangana',
      land_size FLOAT DEFAULT 0,
      crop_types JSON,
      preferred_language VARCHAR(10) DEFAULT 'en',
      notification_prefs JSON,
      password_hash VARCHAR(255),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS procurement_centers (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      address TEXT,
      district VARCHAR(100),
      state VARCHAR(100) DEFAULT 'Telangana',
      location_lat FLOAT NOT NULL,
      location_lng FLOAT NOT NULL,
      capacity_per_slot INT DEFAULT 20,
      operating_hours VARCHAR(50) DEFAULT '08:00-17:00',
      crops_accepted JSON,
      active_counters INT DEFAULT 2,
      is_open BOOLEAN DEFAULT 1,
      avg_processing_minutes FLOAT DEFAULT 8.0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      farmer_id INT NOT NULL,
      center_id INT NOT NULL,
      slot_date DATE NOT NULL,
      slot_time VARCHAR(20) NOT NULL,
      crop_type VARCHAR(100),
      estimated_quantity FLOAT,
      status ENUM('booked','queued','in_progress','completed','cancelled','no_show') DEFAULT 'booked',
      queue_position INT,
      token_id INT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (farmer_id) REFERENCES farmers(id),
      FOREIGN KEY (center_id) REFERENCES procurement_centers(id)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS tokens (
      id INT AUTO_INCREMENT PRIMARY KEY,
      booking_id INT NOT NULL UNIQUE,
      token_code VARCHAR(50) UNIQUE NOT NULL,
      qr_data TEXT,
      issued_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      scanned_at DATETIME NULL,
      status ENUM('active','used','expired','cancelled') DEFAULT 'active',
      FOREIGN KEY (booking_id) REFERENCES bookings(id)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INT AUTO_INCREMENT PRIMARY KEY,
      farmer_id INT NOT NULL,
      type VARCHAR(50) NOT NULL,
      channel ENUM('in_app','sms','whatsapp','push') DEFAULT 'in_app',
      title VARCHAR(255),
      message TEXT NOT NULL,
      is_read BOOLEAN DEFAULT 0,
      sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      status ENUM('pending','sent','delivered','failed') DEFAULT 'sent',
      FOREIGN KEY (farmer_id) REFERENCES farmers(id)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS market_prices (
      id INT AUTO_INCREMENT PRIMARY KEY,
      crop_name VARCHAR(100) NOT NULL,
      crop_name_hi VARCHAR(100),
      crop_name_te VARCHAR(100),
      mandi_name VARCHAR(100) NOT NULL,
      state VARCHAR(100),
      price_per_quintal FLOAT NOT NULL,
      msp FLOAT,
      unit VARCHAR(50) DEFAULT 'INR/quintal',
      date_recorded DATE,
      trend ENUM('up','down','stable') DEFAULT 'stable'
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS schemes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      title_hi VARCHAR(255),
      title_te VARCHAR(255),
      description TEXT NOT NULL,
      description_hi TEXT,
      description_te TEXT,
      eligibility TEXT,
      eligibility_hi TEXT,
      eligibility_te TEXT,
      required_documents JSON,
      link VARCHAR(255),
      icon VARCHAR(50) DEFAULT 'info',
      is_active BOOLEAN DEFAULT 1
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      action VARCHAR(100) NOT NULL,
      entity_type VARCHAR(100) NOT NULL,
      entity_id INT,
      actor_id INT,
      actor_type VARCHAR(50) DEFAULT 'farmer',
      details JSON,
      ip_address VARCHAR(50),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS seeds (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      supplier VARCHAR(255) NOT NULL,
      price FLOAT NOT NULL,
      mrp FLOAT NOT NULL,
      rating FLOAT,
      reviews VARCHAR(20),
      stock INT DEFAULT 0,
      image VARCHAR(500),
      description TEXT,
      badge VARCHAR(100),
      tags JSON
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS seed_orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      farmer_id INT NOT NULL,
      total_amount FLOAT NOT NULL,
      status ENUM('pending','completed','cancelled') DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (farmer_id) REFERENCES farmers(id)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS seed_order_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id INT NOT NULL,
      seed_id INT NOT NULL,
      quantity INT NOT NULL DEFAULT 1,
      price FLOAT NOT NULL,
      FOREIGN KEY (order_id) REFERENCES seed_orders(id) ON DELETE CASCADE,
      FOREIGN KEY (seed_id) REFERENCES seeds(id)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS payments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id INT NOT NULL,
      farmer_id INT NOT NULL,
      amount FLOAT NOT NULL,
      status ENUM('pending','completed','failed','cancelled') DEFAULT 'pending',
      payment_method VARCHAR(50),
      bank_name VARCHAR(100),
      transaction_id VARCHAR(100),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (order_id) REFERENCES seed_orders(id),
      FOREIGN KEY (farmer_id) REFERENCES farmers(id)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS transport_bookings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      farmer_id INT NOT NULL,
      vehicle_name VARCHAR(255) NOT NULL,
      pickup_location VARCHAR(255) NOT NULL,
      drop_location VARCHAR(255) NOT NULL,
      booking_date DATETIME NOT NULL,
      status ENUM('pending','confirmed','completed','cancelled') DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (farmer_id) REFERENCES farmers(id)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS login_codes (
      mobile VARCHAR(20) PRIMARY KEY,
      code_hash CHAR(64),
      attempts INT DEFAULT 0,
      sent_at BIGINT NOT NULL,
      expires_at BIGINT NOT NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS message_log (
      id INT AUTO_INCREMENT PRIMARY KEY,
      booking_id INT NOT NULL,
      audience VARCHAR(20) NOT NULL,
      event VARCHAR(40) NOT NULL,
      status VARCHAR(20) NOT NULL,
      provider_sid VARCHAR(64),
      error_code VARCHAR(20),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY one_per_event (booking_id, audience, event)
    )
  `);
  await pool.query('CREATE TABLE IF NOT EXISTS price_days (day VARCHAR(10) PRIMARY KEY, data MEDIUMTEXT NOT NULL, saved_at VARCHAR(30) NOT NULL)');
  try { await pool.query('ALTER TABLE procurement_centers ADD COLUMN whatsapp_number VARCHAR(20)'); } catch(e) {}

  // Try to alter table to add columns in case it exists
  try { await pool.query('ALTER TABLE seeds ADD COLUMN description TEXT'); } catch(e) {}
  try { await pool.query('ALTER TABLE seeds ADD COLUMN badge VARCHAR(100)'); } catch(e) {}
  try { await pool.query('ALTER TABLE seeds ADD COLUMN tags JSON'); } catch(e) {}

  // Seed default items if empty or less than 15
  const [seedRows] = await pool.query('SELECT COUNT(*) as count FROM seeds');
  if (seedRows[0].count < 15) {
    await pool.query('SET FOREIGN_KEY_CHECKS = 0');
    await pool.query('DELETE FROM seeds');
    await pool.query('SET FOREIGN_KEY_CHECKS = 1');
    
    for (const s of DEFAULT_SEEDS) {
      await pool.query(
        'INSERT INTO seeds (name, supplier, price, mrp, rating, reviews, stock, image, description, badge, tags) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        s
      );
    }
  }

  // A new hosted database starts with the mandis, prices and schemes, as SQLite does.
  const [centerRows] = await pool.query('SELECT COUNT(*) as count FROM procurement_centers');
  if (centerRows[0].count === 0) await require('./seed').seed({ reset: false, skipConnect: true, runFn: prepareRun });
  await fixPositions(async (sql) => (await pool.query(sql))[0], (sql, params) => pool.query(sql, params));

  return pool;
}

async function initDb() {
  if (process.env.USE_SQLITE === 'true' || process.env.VERCEL && !process.env.DB_HOST) {
    return await initSqlite();
  }
  try {
    return await initMysql();
  } catch (err) {
    // A live site must not take bookings into a temporary file that is wiped later.
    if (isProduction && process.env.DB_HOST) {
      pool = null;
      throw new Error(`MySQL unavailable: ${err.code || err.message}`);
    }
    console.warn(`MySQL unavailable (${err.code || err.message}). Falling back to SQLite.`);
    pool = null;
    return await initSqlite();
  }
}

async function getDb() {
  if (pool) return pool;
  if (sqliteDb) return sqliteDb;
  if (!initPromise) {
    initPromise = initDb().catch(err => {
      initPromise = null;
      throw err;
    });
  }
  return await initPromise;
}

async function prepareGet(sql, params = []) {
  if (!pool && !sqliteDb) await getDb();
  if (sqliteDb) {
    const rows = sqliteAll(sql, params);
    return rows.length ? rows[0] : null;
  }
  const [rows] = await pool.execute(sql, params);
  return rows.length ? rows[0] : null;
}

async function prepareAll(sql, params = []) {
  if (!pool && !sqliteDb) await getDb();
  if (sqliteDb) {
    return sqliteAll(sql, params);
  }
  const [rows] = await pool.execute(sql, params);
  return rows;
}

async function prepareRun(sql, params = []) {
  if (!pool && !sqliteDb) await getDb();
  if (sqliteDb) {
    sqliteDb.run(sql, normalizeParams(params));
    const lastRes = sqliteDb.exec('SELECT last_insert_rowid() as id, changes() as changes');
    const row = lastRes[0]?.values[0] || [0, 0];
    saveSqlite();
    return { lastInsertRowid: row[0], changes: row[1] };
  }
  const [result] = await pool.execute(sql, params);
  return { lastInsertRowid: result.insertId, changes: result.affectedRows };
}

const waiting = new Map();

/**
 * Runs `work` for one mandi at a time, so two farmers who book in the same moment cannot take the same place.
 * On MySQL the mandi's row is locked, which also holds between several servers.
 */
async function oneAtATime(centerId, work) {
  if (!pool && !sqliteDb) await getDb();
  if (sqliteDb) {
    const key = String(centerId);
    const turn = (waiting.get(key) || Promise.resolve()).then(() => work({ get: prepareGet, run: prepareRun }));
    const done = turn.catch(() => {});
    waiting.set(key, done);
    done.then(() => { if (waiting.get(key) === done) waiting.delete(key); });
    return turn;
  }
  const conn = await pool.getConnection();
  try {
    // Read committed: after waiting for the lock we must see what the farmer before us booked.
    await conn.query('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
    await conn.query('START TRANSACTION');
    await conn.execute('SELECT id FROM procurement_centers WHERE id = ? FOR UPDATE', [centerId]);
    const result = await work({
      get: async (sql, params = []) => (await conn.execute(sql, params))[0][0] || null,
      run: async (sql, params = []) => {
        const [r] = await conn.execute(sql, params);
        return { lastInsertRowid: r.insertId, changes: r.affectedRows };
      }
    });
    await conn.query('COMMIT');
    return result;
  } catch (err) {
    await conn.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

/** Which database is in use. "temporary" is wiped whenever the hosting service restarts the app. */
const dbKind = () => (pool ? 'mysql' : process.env.VERCEL || process.env.RENDER ? 'temporary' : 'sqlite');

module.exports = { dbKind, getDb, prepareGet, prepareAll, prepareRun, oneAtATime, initDb };
