const express = require('express');
const router = express.Router();
const db = require('../database/db');

// GET /api/projects - List all projects
router.get('/', async (req, res) => {
  try {
    const { status, search } = req.query;
    let sql = 'SELECT * FROM projects WHERE 1=1';
    const params = [];

    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }

    if (search) {
      sql += ' AND (name LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY created_at DESC';

    const projects = await db.allAsync(sql, params);
    
    // Add dynamically calculated progress and task counts to each project
    const projectsWithDetails = [];
    for (const p of projects) {
      const pTasks = await db.allAsync('SELECT status FROM tasks WHERE project_id = ?', [p.id]);
      const total = pTasks.length;
      const completed = pTasks.filter(t => t.status === 'Done').length;
      const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
      
      const memberCountResult = await db.getAsync(
        'SELECT COUNT(*) as count FROM project_members WHERE project_id = ?',
        [p.id]
      );
      
      projectsWithDetails.push({
        ...p,
        taskCount: total,
        progress,
        memberCount: memberCountResult ? memberCountResult.count : 0
      });
    }

    res.json(projectsWithDetails);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve projects', details: err.message });
  }
});

// GET /api/projects/:id - Detailed view of a project
router.get('/:id', async (req, res) => {
  try {
    const projectId = req.params.id;

    // 1. Fetch project core details
    const project = await db.getAsync('SELECT * FROM projects WHERE id = ?', [projectId]);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // 2. Fetch project tasks
    const tasks = await db.allAsync('SELECT * FROM tasks WHERE project_id = ? ORDER BY due_date ASC', [projectId]);
    
    // Calculate progress
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'Done').length;
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Calculate overdue tasks in this project
    const now = new Date().toISOString();
    const overdueTasksCount = tasks.filter(t => t.status !== 'Done' && t.due_date && t.due_date < now).length;

    // 3. Fetch project members (rhythm of collaboration)
    const members = await db.allAsync(
      `SELECT m.id, m.name, m.email, m.committee, pm.role as project_role 
       FROM members m
       JOIN project_members pm ON m.id = pm.member_id
       WHERE pm.project_id = ?`,
      [projectId]
    );

    res.json({
      ...project,
      progress,
      overdueTasksCount,
      tasks,
      members
    });

  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve project details', details: err.message });
  }
});

// POST /api/projects - Create a new project
router.post('/', async (req, res) => {
  const { name, description, status } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Project name is required.' });
  }

  const validStatuses = ['Planning', 'Active', 'Completed', 'On Hold'];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  try {
    const result = await db.runAsync(
      `INSERT INTO projects (name, description, status)
       VALUES (?, ?, ?)`,
      [name, description, status || 'Planning']
    );

    const newProject = await db.getAsync('SELECT * FROM projects WHERE id = ?', [result.lastID]);
    res.status(201).json(newProject);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create project', details: err.message });
  }
});

// PUT /api/projects/:id - Update a project
router.put('/:id', async (req, res) => {
  const { name, description, status } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Project name is required.' });
  }

  const validStatuses = ['Planning', 'Active', 'Completed', 'On Hold'];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  try {
    const project = await db.getAsync('SELECT id FROM projects WHERE id = ?', [req.params.id]);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    await db.runAsync(
      `UPDATE projects 
       SET name = ?, description = ?, status = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [name, description, status || 'Planning', req.params.id]
    );

    const updatedProject = await db.getAsync('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    res.json(updatedProject);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update project', details: err.message });
  }
});

// DELETE /api/projects/:id - Delete a project
router.delete('/:id', async (req, res) => {
  try {
    const project = await db.getAsync('SELECT id FROM projects WHERE id = ?', [req.params.id]);
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    await db.runAsync('DELETE FROM projects WHERE id = ?', [req.params.id]);
    res.json({ message: 'Project and all its associated tasks deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete project', details: err.message });
  }
});

// POST /api/projects/:id/members - Allocate member to project
router.post('/:id/members', async (req, res) => {
  const { member_id, role } = req.body;

  if (!member_id) {
    return res.status(400).json({ error: 'Member ID is required.' });
  }

  try {
    // Check if project exists
    const project = await db.getAsync('SELECT id FROM projects WHERE id = ?', [req.params.id]);
    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    // Check if member exists
    const member = await db.getAsync('SELECT id FROM members WHERE id = ?', [member_id]);
    if (!member) {
      return res.status(404).json({ error: 'Member not found.' });
    }

    // Check if already assigned
    const existing = await db.getAsync(
      'SELECT role FROM project_members WHERE project_id = ? AND member_id = ?',
      [req.params.id, member_id]
    );

    if (existing) {
      return res.status(400).json({ error: 'This member is already assigned to this project.' });
    }

    await db.runAsync(
      `INSERT INTO project_members (project_id, member_id, role)
       VALUES (?, ?, ?)`,
      [req.params.id, member_id, role || 'Contributor']
    );

    res.status(201).json({ message: 'Member successfully assigned to the project.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to assign member to project', details: err.message });
  }
});

// DELETE /api/projects/:id/members/:member_id - Remove member from project
router.delete('/:id/members/:member_id', async (req, res) => {
  try {
    const projectMember = await db.getAsync(
      'SELECT role FROM project_members WHERE project_id = ? AND member_id = ?',
      [req.params.id, req.params.member_id]
    );

    if (!projectMember) {
      return res.status(404).json({ error: 'Member assignment not found on this project.' });
    }

    await db.runAsync(
      'DELETE FROM project_members WHERE project_id = ? AND member_id = ?',
      [req.params.id, req.params.member_id]
    );

    res.json({ message: 'Member removed from project successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove member from project', details: err.message });
  }
});

module.exports = router;
