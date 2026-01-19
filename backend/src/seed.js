require('dotenv').config();
const bcrypt = require('bcryptjs');
const { getPool } = require('./db');

async function seed() {
  const pool = await getPool();
  const [rows] = await pool.query('SELECT id FROM users WHERE username = ? LIMIT 1', ['admin']);
  if (rows.length) {
    console.log('Admin already exists.');
    return;
  }
  const password_hash = await bcrypt.hash('admin123', 10);
  await pool.query(
    'INSERT INTO users (name, username, email, password_hash, role) VALUES (?,?,?,?,?)',
    ['Admin Kampus', 'admin', 'admin@kampus.ac.id', password_hash, 'admin']
  );
  console.log('Seed done: created admin/admin123');
}

seed().then(()=>process.exit(0)).catch((e)=>{ console.error(e); process.exit(1); });
