const express = require('express');
const router = express.Router();
const db = require('../database/db');

// GET /api/onboarding/:member_id - Get all onboarding tasks for a member
router.get('/:member_id', async (req, res) => {
  try {
    const tasks = await db.allAsync(
      'SELECT * FROM onboarding_tasks WHERE member_id = ? ORDER BY created_at ASC',
      [req.params.member_id]
    );
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve onboarding tasks', details: err.message });
  }
});

// POST /api/onboarding/:member_id - Add a custom onboarding task for a member
router.post('/:member_id', async (req, res) => {
  const { task_name, priority, status } = req.body;

  if (!task_name) {
    return res.status(400).json({ error: 'Task name is required.' });
  }

  try {
    // Check if member exists
    const member = await db.getAsync('SELECT id FROM members WHERE id = ?', [req.params.member_id]);
    if (!member) {
      return res.status(404).json({ error: 'Member not found.' });
    }

    const result = await db.runAsync(
      `INSERT INTO onboarding_tasks (member_id, task_name, status, priority)
       VALUES (?, ?, ?, ?)`,
      [req.params.member_id, task_name, status || 'To Do', priority || 'Medium']
    );

    const newTask = await db.getAsync('SELECT * FROM onboarding_tasks WHERE id = ?', [result.lastID]);
    res.status(201).json(newTask);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create onboarding task', details: err.message });
  }
});

// PUT /api/onboarding/:task_id - Update onboarding task status/details
router.put('/:task_id', async (req, res) => {
  const { task_name, status, priority } = req.body;

  try {
    const task = await db.getAsync('SELECT * FROM onboarding_tasks WHERE id = ?', [req.params.task_id]);
    if (!task) {
      return res.status(404).json({ error: 'Onboarding task not found.' });
    }

    const finalTaskName = task_name !== undefined ? task_name : task.task_name;
    const finalStatus = status !== undefined ? status : task.status;
    const finalPriority = priority !== undefined ? priority : task.priority;

    if (finalStatus !== 'To Do' && finalStatus !== 'Done') {
      return res.status(400).json({ error: 'Onboarding task status must be either To Do or Done.' });
    }

    await db.runAsync(
      `UPDATE onboarding_tasks
       SET task_name = ?, status = ?, priority = ?
       WHERE id = ?`,
      [finalTaskName, finalStatus, finalPriority, req.params.task_id]
    );

    const updatedTask = await db.getAsync('SELECT * FROM onboarding_tasks WHERE id = ?', [req.params.task_id]);
    res.json(updatedTask);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update onboarding task', details: err.message });
  }
});

// DELETE /api/onboarding/:task_id - Remove an onboarding task
router.delete('/:task_id', async (req, res) => {
  try {
    const task = await db.getAsync('SELECT id FROM onboarding_tasks WHERE id = ?', [req.params.task_id]);
    if (!task) {
      return res.status(404).json({ error: 'Onboarding task not found.' });
    }

    await db.runAsync('DELETE FROM onboarding_tasks WHERE id = ?', [req.params.task_id]);
    res.json({ message: 'Onboarding task deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete onboarding task', details: err.message });
  }
});

module.exports = router;
