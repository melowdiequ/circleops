const express = require('express');
const router = express.Router();
const db = require('../database/db');

// GET /api/tasks - Get all tasks with optional filters
router.get('/', async (req, res) => {
  try {
    const { project_id, assignee_id, status } = req.query;
    let sql = `
      SELECT t.*, m.name as assignee_name, p.name as project_name 
      FROM tasks t
      LEFT JOIN members m ON t.assignee_id = m.id
      LEFT JOIN projects p ON t.project_id = p.id
      WHERE 1=1
    `;
    const params = [];

    if (project_id) {
      sql += ' AND t.project_id = ?';
      params.push(project_id);
    }

    if (assignee_id) {
      sql += ' AND t.assignee_id = ?';
      params.push(assignee_id);
    }

    if (status) {
      sql += ' AND t.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY t.due_date ASC';

    const tasks = await db.allAsync(sql, params);
    
    // Add dynamic isOverdue calculation
    const now = new Date().toISOString();
    const tasksWithOverdue = tasks.map(task => {
      const isOverdue = task.status !== 'Done' && task.due_date && task.due_date < now ? true : false;
      return {
        ...task,
        isOverdue
      };
    });

    res.json(tasksWithOverdue);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve tasks', details: err.message });
  }
});

// GET /api/tasks/:id - Retrieve single task details
router.get('/:id', async (req, res) => {
  try {
    const task = await db.getAsync(
      `SELECT t.*, m.name as assignee_name, p.name as project_name 
       FROM tasks t
       LEFT JOIN members m ON t.assignee_id = m.id
       LEFT JOIN projects p ON t.project_id = p.id
       WHERE t.id = ?`,
      [req.params.id]
    );

    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    const now = new Date().toISOString();
    const isOverdue = task.status !== 'Done' && task.due_date && task.due_date < now ? true : false;

    res.json({
      ...task,
      isOverdue
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve task', details: err.message });
  }
});

// POST /api/tasks - Create a new task in a project
router.post('/', async (req, res) => {
  const { project_id, title, description, priority, status, assignee_id, due_date } = req.body;

  if (!project_id || !title) {
    return res.status(400).json({ error: 'Project ID and Title are required fields.' });
  }

  const validStatuses = ['To Do', 'In Progress', 'Done'];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  const validPriorities = ['Low', 'Medium', 'High'];
  if (priority && !validPriorities.includes(priority)) {
    return res.status(400).json({ error: `Invalid priority. Must be one of: ${validPriorities.join(', ')}` });
  }

  try {
    // Check if project exists
    const project = await db.getAsync('SELECT id FROM projects WHERE id = ?', [project_id]);
    if (!project) {
      return res.status(404).json({ error: 'Target project does not exist.' });
    }

    // Check if assignee exists if provided
    if (assignee_id) {
      const member = await db.getAsync('SELECT id FROM members WHERE id = ?', [assignee_id]);
      if (!member) {
        return res.status(404).json({ error: 'Assignee member does not exist.' });
      }
    }

    const result = await db.runAsync(
      `INSERT INTO tasks (project_id, title, description, priority, status, assignee_id, due_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [project_id, title, description, priority || 'Medium', status || 'To Do', assignee_id || null, due_date || null]
    );

    const newTask = await db.getAsync('SELECT * FROM tasks WHERE id = ?', [result.lastID]);
    res.status(201).json(newTask);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create task', details: err.message });
  }
});

// PUT /api/tasks/:id - Update a task
router.put('/:id', async (req, res) => {
  const { title, description, priority, status, assignee_id, due_date } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Title is required.' });
  }

  const validStatuses = ['To Do', 'In Progress', 'Done'];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  const validPriorities = ['Low', 'Medium', 'High'];
  if (priority && !validPriorities.includes(priority)) {
    return res.status(400).json({ error: `Invalid priority. Must be one of: ${validPriorities.join(', ')}` });
  }

  try {
    const task = await db.getAsync('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    if (assignee_id) {
      const member = await db.getAsync('SELECT id FROM members WHERE id = ?', [assignee_id]);
      if (!member) {
        return res.status(404).json({ error: 'Assignee member does not exist.' });
      }
    }

    await db.runAsync(
      `UPDATE tasks
       SET title = ?, description = ?, priority = ?, status = ?, assignee_id = ?, due_date = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [title, description, priority || 'Medium', status || 'To Do', assignee_id || null, due_date || null, req.params.id]
    );

    const updatedTask = await db.getAsync('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update task', details: err.message });
  }
});

// DELETE /api/tasks/:id - Delete a task
router.delete('/:id', async (req, res) => {
  try {
    const task = await db.getAsync('SELECT id FROM tasks WHERE id = ?', [req.params.id]);
    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    await db.runAsync('DELETE FROM tasks WHERE id = ?', [req.params.id]);
    res.json({ message: 'Task deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete task', details: err.message });
  }
});

module.exports = router;
