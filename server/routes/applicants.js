const express = require('express');
const router = express.Router();
const db = require('../database/db');

// GET /api/applicants - List all applicants with optional search & status filter
router.get('/', async (req, res) => {
  try {
    const { search, status } = req.query;
    let sql = 'SELECT * FROM applicants WHERE 1=1';
    const params = [];

    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }

    if (search) {
      sql += ' AND (name LIKE ? OR email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY created_at DESC';

    const applicants = await db.allAsync(sql, params);
    res.json(applicants);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve applicants', details: err.message });
  }
});

// GET /api/applicants/:id - Get a single applicant by ID
router.get('/:id', async (req, res) => {
  try {
    const applicant = await db.getAsync('SELECT * FROM applicants WHERE id = ?', [req.params.id]);
    if (!applicant) {
      return res.status(404).json({ error: 'Applicant not found' });
    }
    res.json(applicant);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve applicant', details: err.message });
  }
});

// POST /api/applicants - Create a new applicant
router.post('/', async (req, res) => {
  const { name, email, phone, resume_url, application_answers } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required fields.' });
  }

  try {
    // Check if email already exists
    const existing = await db.getAsync('SELECT id FROM applicants WHERE email = ?', [email]);
    if (existing) {
      return res.status(400).json({ error: 'An applicant with this email already exists.' });
    }

    const answersJson = application_answers ? (typeof application_answers === 'string' ? application_answers : JSON.stringify(application_answers)) : '{}';

    const result = await db.runAsync(
      `INSERT INTO applicants (name, email, phone, resume_url, application_answers, status)
       VALUES (?, ?, ?, ?, ?, 'Applied')`,
      [name, email, phone, resume_url, answersJson]
    );

    const newApplicant = await db.getAsync('SELECT * FROM applicants WHERE id = ?', [result.lastID]);
    res.status(201).json(newApplicant);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create applicant', details: err.message });
  }
});

// PUT /api/applicants/:id - Update an applicant
router.put('/:id', async (req, res) => {
  const { name, email, phone, resume_url, status, application_answers, interview_notes, ai_summary } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required fields.' });
  }

  const validStatuses = ['Applied', 'Screening', 'Interview', 'Accepted', 'Rejected'];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  try {
    // Check if applicant exists
    const applicant = await db.getAsync('SELECT id FROM applicants WHERE id = ?', [req.params.id]);
    if (!applicant) {
      return res.status(404).json({ error: 'Applicant not found' });
    }

    // Check email unique constraint excluding current applicant
    const existingEmail = await db.getAsync('SELECT id FROM applicants WHERE email = ? AND id != ?', [email, req.params.id]);
    if (existingEmail) {
      return res.status(400).json({ error: 'Another applicant is already using this email.' });
    }

    const answersJson = application_answers ? (typeof application_answers === 'string' ? application_answers : JSON.stringify(application_answers)) : '{}';

    await db.runAsync(
      `UPDATE applicants 
       SET name = ?, email = ?, phone = ?, resume_url = ?, status = ?, application_answers = ?, interview_notes = ?, ai_summary = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [name, email, phone, resume_url, status || 'Applied', answersJson, interview_notes, ai_summary, req.params.id]
    );

    const updatedApplicant = await db.getAsync('SELECT * FROM applicants WHERE id = ?', [req.params.id]);
    res.json(updatedApplicant);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update applicant', details: err.message });
  }
});

// DELETE /api/applicants/:id - Delete an applicant
router.delete('/:id', async (req, res) => {
  try {
    const applicant = await db.getAsync('SELECT id FROM applicants WHERE id = ?', [req.params.id]);
    if (!applicant) {
      return res.status(404).json({ error: 'Applicant not found' });
    }

    await db.runAsync('DELETE FROM applicants WHERE id = ?', [req.params.id]);
    res.json({ message: 'Applicant deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete applicant', details: err.message });
  }
});

// POST /api/applicants/:id/convert - Convert accepted applicant to member
router.post('/:id/convert', async (req, res) => {
  const { committee } = req.body;

  if (!committee) {
    return res.status(400).json({ error: 'Committee is required to convert an applicant to a member.' });
  }

  try {
    // 1. Verify applicant exists
    const applicant = await db.getAsync('SELECT * FROM applicants WHERE id = ?', [req.params.id]);
    if (!applicant) {
      return res.status(404).json({ error: 'Applicant not found' });
    }

    // 2. Prevent duplicate conversion
    const existingMember = await db.getAsync('SELECT id FROM members WHERE applicant_id = ?', [req.params.id]);
    if (existingMember) {
      return res.status(400).json({ error: 'This applicant has already been converted to a member.' });
    }

    // 3. Optional: Verify applicant is 'Accepted' (from system guidelines)
    if (applicant.status !== 'Accepted') {
      return res.status(400).json({ error: 'Applicant must be in the Accepted status to be converted.' });
    }

    // 4. Create member record (applicant_id is linked)
    const newMemberResult = await db.runAsync(
      `INSERT INTO members (applicant_id, name, email, role, committee)
       VALUES (?, ?, ?, 'Member', ?)`,
      [applicant.id, applicant.name, applicant.email, committee]
    );

    const memberId = newMemberResult.lastID;

    // 5. Automatically create default onboarding checklist tasks
    const defaultTasks = [
      { task_name: 'Sign organization code of conduct', priority: 'High' },
      { task_name: 'Join official Wizards\' Circle Slack workspace', priority: 'High' },
      { task_name: `Read through the ${committee} Committee Handbook`, priority: 'Medium' },
      { task_name: 'Attend the first General Assembly meeting', priority: 'Medium' }
    ];

    for (const t of defaultTasks) {
      await db.runAsync(
        `INSERT INTO onboarding_tasks (member_id, task_name, status, priority)
         VALUES (?, ?, 'To Do', ?)`,
        [memberId, t.task_name, t.priority]
      );
    }

    // 6. Fetch the newly created member details to return
    const newMember = await db.getAsync('SELECT * FROM members WHERE id = ?', [memberId]);
    res.status(201).json({
      message: 'Applicant successfully converted to member and onboarding tasks created.',
      member: newMember
    });

  } catch (err) {
    res.status(500).json({ error: 'Failed to convert applicant to member', details: err.message });
  }
});

module.exports = router;
