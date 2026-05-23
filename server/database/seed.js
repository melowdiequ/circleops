const fs = require('fs');
const path = require('path');
const db = require('./db');

const schemaPath = path.join(__dirname, 'schema.sql');
const schema = fs.readFileSync(schemaPath, 'utf8');

// Helper to run raw SQL execution with promises
const dbExec = (sql) => {
  return new Promise((resolve, reject) => {
    db.exec(sql, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};

// Helper to execute single queries with promises
const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

async function seedDatabase() {
  console.log('Initializing database tables...');
  try {
    // 1. Build schema
    await dbExec(schema);
    console.log('Database tables created successfully.');
    console.log('Seeding mock data...');

    // 2. Seed Applicants
    const applicants = [
      { name: 'Alice Smith', email: 'alice@example.com', phone: '123-456-7890', resume_url: 'http://example.com/resumes/alice.pdf', application_answers: JSON.stringify({ q1: 'Why Wizards\' Circle?', a1: 'I want to build magical web apps!' }), status: 'Applied', interview_notes: null, ai_summary: 'Highly interested candidate with basic HTML/CSS knowledge.' },
      { name: 'Bob Jones', email: 'bob@example.com', phone: '234-567-8901', resume_url: 'http://example.com/resumes/bob.pdf', application_answers: JSON.stringify({ q1: 'Why Wizards\' Circle?', a1: 'I love system administration.' }), status: 'Screening', interview_notes: 'Resume looks good. Schedule screening.', ai_summary: 'Experienced with Linux environments and shell scripting.' },
      { name: 'Charlie Brown', email: 'charlie@example.com', phone: '345-678-9012', resume_url: 'http://example.com/resumes/charlie.pdf', application_answers: JSON.stringify({ q1: 'Why Wizards\' Circle?', a1: 'I want to improve my PM skills.' }), status: 'Interview', interview_notes: 'Strong communication skills. Throws good events.', ai_summary: 'Passionate about student leadership and event planning.' },
      { name: 'Diana Prince', email: 'diana@example.com', phone: '456-789-0123', resume_url: 'http://example.com/resumes/diana.pdf', application_answers: JSON.stringify({ q1: 'Why Wizards\' Circle?', a1: 'Design is my superpower.' }), status: 'Accepted', interview_notes: 'Amazing portfolio. Fits the Design Committee perfectly.', ai_summary: 'Exceptional designer with portfolio showcasing modern clean aesthetics.' },
      { name: 'Ethan Hunt', email: 'ethan@example.com', phone: '567-890-1234', resume_url: 'http://example.com/resumes/ethan.pdf', application_answers: JSON.stringify({ q1: 'Why Wizards\' Circle?', a1: 'I am too busy for student orgs.' }), status: 'Rejected', interview_notes: 'Not enough availability for commitment.', ai_summary: 'Skilled developer but scheduling conflicts prevent participation.' }
    ];

    for (const app of applicants) {
      await dbRun(
        `INSERT INTO applicants (name, email, phone, resume_url, application_answers, status, interview_notes, ai_summary)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [app.name, app.email, app.phone, app.resume_url, app.application_answers, app.status, app.interview_notes, app.ai_summary]
      );
    }
    console.log('Applicants seeded.');

    // 3. Seed Members
    // Diana Prince (id = 3) is converted from applicants (id = 4).
    const members = [
      { applicant_id: null, name: 'Beatrix Lestrange', email: 'beatrix@wizzardscircle.org', role: 'Recruitment Lead', committee: 'Recruitment' },
      { applicant_id: null, name: 'Caelum Thorne', email: 'caelum@wizzardscircle.org', role: 'Project Manager', committee: 'Development' },
      { applicant_id: 4, name: 'Diana Prince', email: 'diana@example.com', role: 'Member', committee: 'Design' }
    ];

    for (const mem of members) {
      await dbRun(
        `INSERT INTO members (applicant_id, name, email, role, committee)
         VALUES (?, ?, ?, ?, ?)`,
        [mem.applicant_id, mem.name, mem.email, mem.role, mem.committee]
      );
    }
    console.log('Members seeded.');

    // 4. Seed Onboarding Tasks (Diana, member_id = 3)
    const onboardingTasks = [
      { member_id: 3, task_name: 'Sign organization code of conduct', status: 'Done', priority: 'High' },
      { member_id: 3, task_name: 'Join official Wizards\' Circle Slack workspace', status: 'To Do', priority: 'High' },
      { member_id: 3, task_name: 'Read through Design Committee Handbook', status: 'To Do', priority: 'Medium' }
    ];

    for (const task of onboardingTasks) {
      await dbRun(
        `INSERT INTO onboarding_tasks (member_id, task_name, status, priority)
         VALUES (?, ?, ?, ?)`,
        [task.member_id, task.task_name, task.status, task.priority]
      );
    }
    console.log('Onboarding tasks seeded.');

    // 5. Seed Projects
    const projects = [
      { name: 'CircleOps Core Dashboard', description: 'Internal operations management system built with Express and React.', status: 'Active' },
      { name: 'Wizards\' Circle Web Rebrand', description: 'Rebranding and modernizing the primary public-facing portal.', status: 'Planning' }
    ];

    for (const proj of projects) {
      await dbRun(
        `INSERT INTO projects (name, description, status)
         VALUES (?, ?, ?)`,
        [proj.name, proj.description, proj.status]
      );
    }
    console.log('Projects seeded.');

    // 6. Seed Project Members Junction
    const projectMembers = [
      { project_id: 1, member_id: 2, role: 'Lead PM' }, // Caelum
      { project_id: 1, member_id: 1, role: 'Tester/Recruiter' }, // Beatrix
      { project_id: 2, member_id: 3, role: 'Lead UI/UX Designer' } // Diana
    ];

    for (const pm of projectMembers) {
      await dbRun(
        `INSERT INTO project_members (project_id, member_id, role)
         VALUES (?, ?, ?)`,
        [pm.project_id, pm.member_id, pm.role]
      );
    }
    console.log('Project members seeded.');

    // 7. Seed Tasks (with overdue tasks)
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    const threeDaysAgoStr = threeDaysAgo.toISOString();

    const fiveDaysAgo = new Date();
    fiveDaysAgo.setDate(fiveDaysAgo.getDate() - 5);
    const fiveDaysAgoStr = fiveDaysAgo.toISOString();

    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const nextWeekStr = nextWeek.toISOString();

    const tasks = [
      { project_id: 1, title: 'Set up SQLite Database Schema', description: 'Create database configurations, tables and initialization files.', priority: 'High', status: 'Done', assignee_id: 2, due_date: threeDaysAgoStr },
      { project_id: 1, title: 'Create API Endpoint validation', description: 'Implement request schema checks for all incoming POST/PUT bodies.', priority: 'Medium', status: 'In Progress', assignee_id: 2, due_date: nextWeekStr },
      { project_id: 1, title: 'Write unit tests for endpoints', description: 'Write API testing scripts using Supertest and Jest.', priority: 'Low', status: 'To Do', assignee_id: 1, due_date: nextWeekStr },
      
      // Overdue Task 1: Design Landing Page Mockup (In Progress, High, past due_date)
      { project_id: 1, title: 'Design Landing Page Mockup', description: 'Establish main branding, geometric components and core visual widgets.', priority: 'High', status: 'In Progress', assignee_id: 1, due_date: threeDaysAgoStr },
      
      // Overdue Task 2: Draft Project Milestones (To Do, Medium, past due_date)
      { project_id: 1, title: 'Draft Project Milestones', description: 'Coordinate with executive chairs to timeline active projects.', priority: 'Medium', status: 'To Do', assignee_id: 2, due_date: fiveDaysAgoStr }
    ];

    for (const t of tasks) {
      await dbRun(
        `INSERT INTO tasks (project_id, title, description, priority, status, assignee_id, due_date)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [t.project_id, t.title, t.description, t.priority, t.status, t.assignee_id, t.due_date]
      );
    }
    console.log('Tasks seeded.');
    console.log('Database initialization and seeding completed successfully.');
  } catch (err) {
    console.error('Error during database seeding:', err.message);
    process.exit(1);
  } finally {
    db.close();
  }
}

seedDatabase();
