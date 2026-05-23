const express = require('express');
const router = express.Router();
const db = require('../database/db');

// GET /api/members - List all members with optional search/committee filters
router.get('/', async (req, res) => {
  try {
    const { search, committee } = req.query;
    let sql = 'SELECT * FROM members WHERE 1=1';
    const params = [];

    if (committee) {
      sql += ' AND committee = ?';
      params.push(committee);
    }

    if (search) {
      sql += ' AND (name LIKE ? OR email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY name ASC';

    const members = await db.allAsync(sql, params);
    
    // Add onboarding progress calculation to each member listed
    const membersWithProgress = [];
    for (const mem of members) {
      const tasks = await db.allAsync('SELECT status FROM onboarding_tasks WHERE member_id = ?', [mem.id]);
      const total = tasks.length;
      const completed = tasks.filter(t => t.status === 'Done').length;
      const onboardingProgress = total > 0 ? Math.round((completed / total) * 100) : 0;
      
      membersWithProgress.push({
        ...mem,
        onboardingProgress
      });
    }

    res.json(membersWithProgress);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve members', details: err.message });
  }
});

// GET /api/members/:id - Detail view of a member
router.get('/:id', async (req, res) => {
  try {
    const memberId = req.params.id;

    // 1. Fetch member core details
    const member = await db.getAsync('SELECT * FROM members WHERE id = ?', [memberId]);
    if (!member) {
      return res.status(404).json({ error: 'Member not found' });
    }

    // 2. Fetch onboarding tasks
    const onboardingTasks = await db.allAsync('SELECT * FROM onboarding_tasks WHERE member_id = ?', [memberId]);
    const totalOnboarding = onboardingTasks.length;
    const completedOnboarding = onboardingTasks.filter(t => t.status === 'Done').length;
    const onboardingProgress = totalOnboarding > 0 ? Math.round((completedOnboarding / totalOnboarding) * 100) : 0;

    // 3. Fetch active projects the member is involved in
    const activeProjects = await db.allAsync(
      `SELECT p.*, pm.role as project_role 
       FROM projects p
       JOIN project_members pm ON p.id = pm.project_id
       WHERE pm.member_id = ?`,
      [memberId]
    );

    // 4. Fetch total task load assigned to this member
    const taskCountResult = await db.getAsync(
      'SELECT COUNT(*) as count FROM tasks WHERE assignee_id = ?',
      [memberId]
    );
    const totalAssignedTasks = taskCountResult ? taskCountResult.count : 0;

    res.json({
      ...member,
      onboardingProgress,
      onboardingTasks,
      activeProjects,
      totalAssignedTasks
    });

  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve member details', details: err.message });
  }
});

// POST /api/members - Add a member manually
router.post('/', async (req, res) => {
  const { name, email, role, committee } = req.body;

  if (!name || !email || !committee) {
    return res.status(400).json({ error: 'Name, email, and committee are required fields.' });
  }

  try {
    // Check if email already exists
    const existing = await db.getAsync('SELECT id FROM members WHERE email = ?', [email]);
    if (existing) {
      return res.status(400).json({ error: 'A member with this email already exists.' });
    }

    const result = await db.runAsync(
      `INSERT INTO members (name, email, role, committee)
       VALUES (?, ?, ?, ?)`,
      [name, email, role || 'Member', committee]
    );

    const newMember = await db.getAsync('SELECT * FROM members WHERE id = ?', [result.lastID]);
    res.status(201).json(newMember);
  } catch (err) {
    res.status(500).json({ error: 'Failed to manually add member', details: err.message });
  }
});

// PUT /api/members/:id - Update member details
router.put('/:id', async (req, res) => {
  const { name, email, role, committee } = req.body;

  if (!name || !email || !committee) {
    return res.status(400).json({ error: 'Name, email, and committee are required.' });
  }

  try {
    const member = await db.getAsync('SELECT id FROM members WHERE id = ?', [req.params.id]);
    if (!member) {
      return res.status(404).json({ error: 'Member not found' });
    }

    // Verify email uniqueness excluding current member
    const existingEmail = await db.getAsync('SELECT id FROM members WHERE email = ? AND id != ?', [email, req.params.id]);
    if (existingEmail) {
      return res.status(400).json({ error: 'Another member is already using this email.' });
    }

    await db.runAsync(
      `UPDATE members 
       SET name = ?, email = ?, role = ?, committee = ?
       WHERE id = ?`,
      [name, email, role || 'Member', committee, req.params.id]
    );

    const updatedMember = await db.getAsync('SELECT * FROM members WHERE id = ?', [req.params.id]);
    res.json(updatedMember);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update member details', details: err.message });
  }
});

// DELETE /api/members/:id - Delete a member
router.delete('/:id', async (req, res) => {
  try {
    const member = await db.getAsync('SELECT id FROM members WHERE id = ?', [req.params.id]);
    if (!member) {
      return res.status(404).json({ error: 'Member not found' });
    }

    await db.runAsync('DELETE FROM members WHERE id = ?', [req.params.id]);
    res.json({ message: 'Member profile deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete member profile', details: err.message });
  }
});

module.exports = router;
