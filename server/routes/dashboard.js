const express = require('express');
const router = express.Router();
const db = require('../database/db');

// GET /api/dashboard/metrics - Compile dashboard dashboard statistics
router.get('/metrics', async (req, res) => {
  try {
    const now = new Date().toISOString();

    // 1. Applicants count (Total & status breakdown)
    const totalApplicantsResult = await db.getAsync('SELECT COUNT(*) as count FROM applicants');
    const totalApplicants = totalApplicantsResult ? totalApplicantsResult.count : 0;

    const applicantStatusBreakdown = await db.allAsync(
      'SELECT status, COUNT(*) as count FROM applicants GROUP BY status'
    );
    const applicantsByStatus = {
      Applied: 0,
      Screening: 0,
      Interview: 0,
      Accepted: 0,
      Rejected: 0
    };
    applicantStatusBreakdown.forEach(row => {
      if (applicantsByStatus[row.status] !== undefined) {
        applicantsByStatus[row.status] = row.count;
      }
    });

    // 2. Members count (Total)
    const totalMembersResult = await db.getAsync('SELECT COUNT(*) as count FROM members');
    const totalMembers = totalMembersResult ? totalMembersResult.count : 0;

    // 3. Projects count (Total & status breakdown)
    const totalProjectsResult = await db.getAsync('SELECT COUNT(*) as count FROM projects');
    const totalProjects = totalProjectsResult ? totalProjectsResult.count : 0;

    const projectStatusBreakdown = await db.allAsync(
      'SELECT status, COUNT(*) as count FROM projects GROUP BY status'
    );
    const projectsByStatus = {
      Planning: 0,
      Active: 0,
      Completed: 0,
      'On Hold': 0
    };
    projectStatusBreakdown.forEach(row => {
      if (projectsByStatus[row.status] !== undefined) {
        projectsByStatus[row.status] = row.count;
      }
    });

    // 4. Overdue tasks count (dynamically calculated)
    const overdueResult = await db.getAsync(
      'SELECT COUNT(*) as count FROM tasks WHERE status != "Done" AND due_date IS NOT NULL AND due_date < ?',
      [now]
    );
    const overdueTasksCount = overdueResult ? overdueResult.count : 0;

    // 5. Global onboarding completion percentage
    const onboardingAvgResult = await db.getAsync(
      "SELECT (SUM(CASE WHEN status = 'Done' THEN 1 ELSE 0 END) * 100.0 / COUNT(*)) as average FROM onboarding_tasks"
    );
    const onboardingAverage = onboardingAvgResult && onboardingAvgResult.average !== null 
      ? Math.round(onboardingAvgResult.average) 
      : 0;

    // 6. Recent activity timeline aggregator
    const recentApplicants = await db.allAsync(
      "SELECT id, name, status, created_at, 'applicant' as type FROM applicants ORDER BY created_at DESC LIMIT 5"
    );
    const recentTasks = await db.allAsync(
      `SELECT t.id, t.title as name, t.status, t.created_at, 'task' as type, p.name as project_name 
       FROM tasks t 
       JOIN projects p ON t.project_id = p.id 
       ORDER BY t.created_at DESC LIMIT 5`
    );
    const recentMembers = await db.allAsync(
      "SELECT id, name, committee as status, joined_at as created_at, 'member' as type FROM members ORDER BY joined_at DESC LIMIT 5"
    );

    // Merge recent logs, sort, and slice to top 5
    const activityFeed = [
      ...recentApplicants.map(a => ({ id: a.id, title: `New Applicant: ${a.name}`, details: `Status: ${a.status}`, date: a.created_at, category: 'recruitment' })),
      ...recentTasks.map(t => ({ id: t.id, title: `Task Created: ${t.name}`, details: `Project: ${t.project_name} | Status: ${t.status}`, date: t.created_at, category: 'project' })),
      ...recentMembers.map(m => ({ id: m.id, title: `New Member Onboarded: ${m.name}`, details: `Committee: ${m.status}`, date: m.created_at, category: 'member' }))
    ];

    activityFeed.sort((a, b) => new Date(b.date) - new Date(a.date));
    const recentActivity = activityFeed.slice(0, 5);

    res.json({
      metrics: {
        totalApplicants,
        applicantsByStatus,
        totalMembers,
        totalProjects,
        projectsByStatus,
        overdueTasksCount,
        onboardingAverage
      },
      recentActivity
    });

  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve dashboard metrics', details: err.message });
  }
});

module.exports = router;
