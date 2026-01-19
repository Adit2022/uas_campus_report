const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getPool } = require('../db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, username, email, password } = req.body || {};
    if (!name || !username || !password) {
      return res.status(400).json({ message: 'name, username, password wajib diisi' });
    }

    const pool = await getPool();
    const [exists] = await pool.query(
      'SELECT id FROM users WHERE username = ? OR email = ? LIMIT 1',
      [username, email || null]
    );
    if (exists.length) return res.status(409).json({ message: 'Username/email sudah digunakan' });

    const password_hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (name, username, email, password_hash, role) VALUES (?,?,?,?,?)',
      [name, username, email || null, password_hash, 'mahasiswa']
    );
    return res.status(201).json({ id: result.insertId, message: 'Registrasi berhasil' });
  } catch (e) {
    return res.status(500).json({ message: 'Server error', error: String(e.message || e) });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) return res.status(400).json({ message: 'username & password wajib' });

    const pool = await getPool();
    const [rows] = await pool.query('SELECT * FROM users WHERE username = ? LIMIT 1', [username]);
    if (!rows.length) return res.status(401).json({ message: 'Login gagal' });

    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ message: 'Login gagal' });

    const token = jwt.sign(
      { id: user.id, role: user.role, username: user.username, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    return res.json({ token, user: { id: user.id, name: user.name, username: user.username, role: user.role } });
  } catch (e) {
    return res.status(500).json({ message: 'Server error', error: String(e.message || e) });
  }
});

router.get('/me', authRequired, async (req, res) => {
  return res.json({ user: req.user });
});

module.exports = router;
