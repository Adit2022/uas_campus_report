const express = require('express');
const { getPool } = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');

function createIssuesRouter(uploader) {
  const router = express.Router();

  function canAccessIssue(user, issueRow) {
    if (!issueRow) return false;
    if (user.role === 'admin') return true;
    return issueRow.reporter_id === user.id;
  }

  router.get('/', authRequired, async (req, res) => {
    try {
      const pool = await getPool();
      let sql = `
        SELECT i.*, u.name AS reporter_name, u.username AS reporter_username
        FROM issues i
        JOIN users u ON u.id = i.reporter_id
      `;
      const params = [];
      if (req.user.role !== 'admin') {
        sql += ' WHERE i.reporter_id = ?';
        params.push(req.user.id);
      }
      sql += ' ORDER BY i.created_at DESC LIMIT 200';
      const [rows] = await pool.query(sql, params);
      return res.json({ items: rows });
    } catch (e) {
      return res.status(500).json({ message: 'Server error', error: String(e.message || e) });
    }
  });

  router.get('/:id', authRequired, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id)) return res.status(400).json({ message: 'Invalid id' });

      const pool = await getPool();
      const [rows] = await pool.query(`
        SELECT i.*, u.name AS reporter_name, u.username AS reporter_username
        FROM issues i
        JOIN users u ON u.id = i.reporter_id
        WHERE i.id = ?
        LIMIT 1
      `, [id]);

      const issue = rows[0];
      if (!issue) return res.status(404).json({ message: 'Not found' });
      if (!canAccessIssue(req.user, issue)) return res.status(403).json({ message: 'Forbidden' });

      const [timeline] = await pool.query(`
        SELECT iu.*, uu.name AS actor_name, uu.role AS actor_role
        FROM issue_updates iu
        JOIN users uu ON uu.id = iu.created_by
        WHERE iu.issue_id = ?
        ORDER BY iu.created_at ASC
      `, [id]);

      return res.json({ issue, timeline });
    } catch (e) {
      return res.status(500).json({ message: 'Server error', error: String(e.message || e) });
    }
  });

  router.post('/', authRequired, requireRole('mahasiswa'), uploader.single('photo'), async (req, res) => {
    try {
      const { title, location, description } = req.body || {};
      if (!title || !location || !description) return res.status(400).json({ message: 'title, location, description wajib' });

      const photo_path = req.file ? `/uploads/${req.file.filename}` : null;

      const pool = await getPool();
      const [result] = await pool.query(
        `INSERT INTO issues (reporter_id, title, location, description, photo_path, current_status)
         VALUES (?,?,?,?,?, 'submitted')`,
        [req.user.id, title, location, description, photo_path]
      );
      const issueId = result.insertId;

      await pool.query(
        `INSERT INTO issue_updates (issue_id, status, note, created_by)
         VALUES (?,?,?,?)`,
        [issueId, 'submitted', 'Laporan dikirim', req.user.id]
      );

      return res.status(201).json({ id: issueId, message: 'Laporan berhasil dibuat' });
    } catch (e) {
      return res.status(500).json({ message: 'Server error', error: String(e.message || e) });
    }
  });

  router.patch('/:id/status', authRequired, requireRole('admin'), async (req, res) => {
    try {
      const id = Number(req.params.id);
      const { status, note } = req.body || {};
      const allowed = ['received','in_progress','done'];
      if (!allowed.includes(status)) return res.status(400).json({ message: 'Status tidak valid' });

      const pool = await getPool();
      const [rows] = await pool.query('SELECT * FROM issues WHERE id = ? LIMIT 1', [id]);
      if (!rows.length) return res.status(404).json({ message: 'Not found' });

      await pool.query('UPDATE issues SET current_status = ?, updated_at = NOW() WHERE id = ?', [status, id]);
      await pool.query(
        'INSERT INTO issue_updates (issue_id, status, note, created_by) VALUES (?,?,?,?)',
        [id, status, note || null, req.user.id]
      );

      return res.json({ message: 'Status diperbarui' });
    } catch (e) {
      return res.status(500).json({ message: 'Server error', error: String(e.message || e) });
    }
  });

  router.post('/:id/after-photo', authRequired, requireRole('admin'), uploader.single('photo'), async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!req.file) return res.status(400).json({ message: 'File foto wajib' });

      const after_photo_path = `/uploads/${req.file.filename}`;
      const note = (req.body && req.body.note) ? String(req.body.note) : 'Perbaikan selesai';

      const pool = await getPool();
      const [rows] = await pool.query('SELECT * FROM issues WHERE id = ? LIMIT 1', [id]);
      if (!rows.length) return res.status(404).json({ message: 'Not found' });

      await pool.query(
        'UPDATE issues SET after_photo_path = ?, current_status = ?, updated_at = NOW() WHERE id = ?',
        [after_photo_path, 'done', id]
      );
      await pool.query(
        'INSERT INTO issue_updates (issue_id, status, note, created_by) VALUES (?,?,?,?)',
        [id, 'done', note, req.user.id]
      );

      return res.json({ message: 'Foto perbaikan diupload & status done' });
    } catch (e) {
      return res.status(500).json({ message: 'Server error', error: String(e.message || e) });
    }
  });

  router.delete('/:id', authRequired, requireRole('admin'), async (req, res) => {
    try {
      const id = Number(req.params.id);
      const pool = await getPool();
      const [result] = await pool.query('DELETE FROM issues WHERE id = ?', [id]);
      if (!result.affectedRows) return res.status(404).json({ message: 'Not found' });
      return res.json({ message: 'Laporan dihapus' });
    } catch (e) {
      return res.status(500).json({ message: 'Server error', error: String(e.message || e) });
    }
  });

  return router;
}

module.exports = { createIssuesRouter };
