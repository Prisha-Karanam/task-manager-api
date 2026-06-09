const pool = require('../config/db');

// GET /api/v1/tasks
// user → own tasks only | admin → all tasks
const getTasks = async (req, res, next) => {
  try {
    let result;
    if (req.user.role === 'admin') {
      result = await pool.query(
        `SELECT t.*, u.name AS owner_name, u.email AS owner_email
         FROM tasks t JOIN users u ON t.user_id = u.id
         ORDER BY t.created_at DESC`
      );
    } else {
      result = await pool.query(
        'SELECT * FROM tasks WHERE user_id = $1 ORDER BY created_at DESC',
        [req.user.id]
      );
    }
    return res.status(200).json({ success: true, count: result.rows.length, data: result.rows });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/tasks/:id
const getTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM tasks WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const task = result.rows[0];

    // Non-admin can only view own tasks
    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    return res.status(200).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

// POST /api/v1/tasks
const createTask = async (req, res, next) => {
  try {
    const { title, description = '', status = 'pending' } = req.body;
    const result = await pool.query(
      `INSERT INTO tasks (title, description, status, user_id)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [title, description, status, req.user.id]
    );
    return res.status(201).json({ success: true, message: 'Task created.', data: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

// PUT /api/v1/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await pool.query('SELECT * FROM tasks WHERE id = $1', [id]);

    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const task = existing.rows[0];

    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const title       = req.body.title       ?? task.title;
    const description = req.body.description ?? task.description;
    const status      = req.body.status      ?? task.status;

    const result = await pool.query(
      `UPDATE tasks SET title = $1, description = $2, status = $3
       WHERE id = $4 RETURNING *`,
      [title, description, status, id]
    );

    return res.status(200).json({ success: true, message: 'Task updated.', data: result.rows[0] });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/v1/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await pool.query('SELECT * FROM tasks WHERE id = $1', [id]);

    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const task = existing.rows[0];

    if (req.user.role !== 'admin' && task.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    await pool.query('DELETE FROM tasks WHERE id = $1', [id]);
    return res.status(200).json({ success: true, message: 'Task deleted.' });
  } catch (err) {
    next(err);
  }
};

// GET /api/v1/admin/users  (admin only)
const getAllUsers = async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC'
    );
    return res.status(200).json({ success: true, count: result.rows.length, data: result.rows });
  } catch (err) {
    next(err);
  }
};

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask, getAllUsers };
