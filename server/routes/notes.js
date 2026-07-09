const express = require('express');
const router = express.Router();
let pool;
try {
  pool = require('../db');
} catch {
  pool = require('../db_example');
}

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, title, updated_at FROM notes WHERE user_id = 1 ORDER BY updated_at DESC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM notes WHERE id = ? AND user_id = 1', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Note not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { title, content } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO notes (title, content, user_id) VALUES (?, ?, 1)',
      [title, content]
    );
    res.status(201).json({ id: result.insertId, title });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { title, content } = req.body;
  try {
    await pool.query(
      'UPDATE notes SET title = ?, content = ? WHERE id = ? AND user_id = 1',
      [title, content, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM notes WHERE id = ? AND user_id = 1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;