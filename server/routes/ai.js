const express = require('express');
const router = express.Router();
const db = require('../database/db');
const gemini = require('../services/geminiService');

// POST /api/ai/applicant-summary - Generate evaluation summary
router.post('/applicant-summary', async (req, res) => {
  console.log('AI Route: /applicant-summary called, body exists:', !!req.body);
  const { applicant_id } = req.body;
  if (!applicant_id) {
    return res.status(400).json({ error: 'Applicant ID is required.' });
  }

  try {
    const applicant = await db.getAsync('SELECT name, phone, resume_url, application_answers FROM applicants WHERE id = ?', [applicant_id]);
    if (!applicant) {
      return res.status(404).json({ error: 'Applicant not found.' });
    }

    let answers = {};
    try {
      answers = typeof applicant.application_answers === 'string' 
        ? JSON.parse(applicant.application_answers) 
        : applicant.application_answers;
    } catch (e) {
      answers = { rawAnswers: applicant.application_answers };
    }

    // Safety: Only pass Name, Phone, Resume, and answers. NO Email address or Database ID.
    const summary = await gemini.generateApplicantSummary(
      applicant.name,
      applicant.phone,
      applicant.resume_url,
      answers
    );

    res.json({ summary });
  } catch (err) {
    console.error('Gemini error on /applicant-summary:', err.message);
    res.status(500).json({ error: 'Failed to generate applicant summary.', details: err.message });
  }
});

// POST /api/ai/onboarding-plan - Generate onboarding plan
router.post('/onboarding-plan', async (req, res) => {
  console.log('AI Route: /onboarding-plan called, body exists:', !!req.body);
  const { member_id, committee } = req.body;
  if (!member_id) {
    return res.status(400).json({ error: 'Member ID is required.' });
  }

  try {
    const member = await db.getAsync('SELECT name, committee FROM members WHERE id = ?', [member_id]);
    if (!member) {
      return res.status(404).json({ error: 'Member not found.' });
    }

    const selectedCommittee = committee || member.committee || 'General';
    const plan = await gemini.generateOnboardingPlan(member.name, selectedCommittee);

    res.json({ plan });
  } catch (err) {
    console.error('Gemini error on /onboarding-plan:', err.message);
    res.status(500).json({ error: 'Failed to generate onboarding checklist.', details: err.message });
  }
});

// POST /api/ai/project-breakdown - Propose tasks for project
router.post('/project-breakdown', async (req, res) => {
  console.log('AI Route: /project-breakdown called, body exists:', !!req.body);
  const { project_id } = req.body;
  if (!project_id) {
    return res.status(400).json({ error: 'Project ID is required.' });
  }

  try {
    const project = await db.getAsync('SELECT name, description FROM projects WHERE id = ?', [project_id]);
    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }

    const tasks = await gemini.generateProjectBreakdown(project.name, project.description);
    res.json({ tasks });
  } catch (err) {
    console.error('Gemini error on /project-breakdown:', err.message);
    res.status(500).json({ error: 'Failed to generate project task breakdown.', details: err.message });
  }
});

// POST /api/ai/task-reminder - Draft polite reminder nudge
router.post('/task-reminder', async (req, res) => {
  console.log('AI Route: /task-reminder called, body exists:', !!req.body);
  const { task_id } = req.body;
  if (!task_id) {
    return res.status(400).json({ error: 'Task ID is required.' });
  }

  try {
    const task = await db.getAsync(
      `SELECT t.title, t.description, t.due_date, m.name as assignee_name, p.name as project_name 
       FROM tasks t
       LEFT JOIN members m ON t.assignee_id = m.id
       LEFT JOIN projects p ON t.project_id = p.id
       WHERE t.id = ?`,
      [task_id]
    );

    if (!task) {
      return res.status(404).json({ error: 'Task not found.' });
    }

    const reminder = await gemini.generateTaskReminder(
      task.title,
      task.description,
      task.assignee_name,
      task.project_name,
      task.due_date
    );

    res.json({ reminder });
  } catch (err) {
    console.error('Gemini error on /task-reminder:', err.message);
    res.status(500).json({ error: 'Failed to generate task reminder notification.', details: err.message });
  }
});

// POST /api/ai/chat - General Assistant conversation
router.post('/chat', async (req, res) => {
  console.log('AI Route: /chat called, body exists:', !!req.body);
  const { message, history } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'Message content is required.' });
  }

  try {
    const response = await gemini.chatSandbox(message, history || []);
    res.json({ response });
  } catch (err) {
    console.error('Gemini error on /chat:', err.message);
    res.status(500).json({ error: 'Failed to query operations assistant.', details: err.message });
  }
});

// GET /api/ai/status - Verify if AI key is configured
router.get('/status', (req, res) => {
  res.json({
    aiConfigured: !gemini.isMockMode
  });
});

module.exports = router;
