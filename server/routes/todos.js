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
    const [lists] = await pool.query('SELECT * FROM todo_lists WHERE user_id = 1 ORDER BY updated_at DESC');
    for (let list of lists) {
      const [items] = await pool.query(
        'SELECT * FROM todo_items WHERE list_id = ? ORDER BY position ASC',
        [list.id]
      );
      list.items = items;
    }
    res.json(lists);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/lists', async (req, res) => {
  const { title } = req.body;
  try {
    const [result] = await pool.query('INSERT INTO todo_lists (title, user_id) VALUES (?, 1)', [title]);
    res.status(201).json({ id: result.insertId, title, items: [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/lists/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM todo_lists WHERE id = ? AND user_id = 1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/lists/:listId/items', async (req, res) => {
  const { text } = req.body;
  const { listId } = req.params;
  try {
    const [result] = await pool.query('INSERT INTO todo_items (list_id, text) VALUES (?, ?)', [listId, text]);
    res.status(201).json({ id: result.insertId, text, completed: false, position: 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/items/:id', async (req, res) => {
  const { text, completed, position } = req.body;
  try {
    await pool.query(
      'UPDATE todo_items SET text = COALESCE(?, text), completed = COALESCE(?, completed), position = COALESCE(?, position) WHERE id = ?',
      [text, completed, position, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/items/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM todo_items WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;