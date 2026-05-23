const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('=== Starting CircleOps Workflow Verification Suite ===\n');
  let testCount = 0;
  let passedCount = 0;

  function assert(condition, message) {
    testCount++;
    if (condition) {
      console.log(`[PASS] Test ${testCount}: ${message}`);
      passedCount++;
    } else {
      console.error(`[FAIL] Test ${testCount}: ${message}`);
      process.exitCode = 1;
    }
  }

  try {
    // 1. Dashboard loads metrics
    const metricsRes = await fetch(`${BASE_URL}/dashboard/metrics`);
    assert(metricsRes.status === 200, 'GET /api/dashboard/metrics returns status 200');
    const metricsData = await metricsRes.json();
    assert(metricsData.metrics !== undefined, 'Dashboard response has metrics object');
    assert(metricsData.recentActivity !== undefined, 'Dashboard response has recentActivity list');
    
    // 2. Applicants list loads
    const applicantsRes = await fetch(`${BASE_URL}/applicants`);
    assert(applicantsRes.status === 200, 'GET /api/applicants returns status 200');
    const applicants = await applicantsRes.json();
    assert(Array.isArray(applicants), 'Applicants list is an array');

    // 3. Add applicant works
    const newEmail = `tester-${Date.now()}@wizards.com`;
    const createRes = await fetch(`${BASE_URL}/applicants`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Workflow Tester',
        email: newEmail,
        phone: '123-456-7890',
        resume_url: 'http://testresume.com/file.pdf',
        application_answers: { experience: '2 years of React development' }
      })
    });
    assert(createRes.status === 201, 'POST /api/applicants creates a new applicant (201)');
    const createdApplicant = await createRes.json();
    assert(createdApplicant.id !== undefined, 'Created applicant has an ID');
    assert(createdApplicant.status === 'Applied', 'Default applicant status is "Applied"');

    // 4. Edit applicant works
    const updateRes = await fetch(`${BASE_URL}/applicants/${createdApplicant.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Workflow Tester - Edited',
        email: newEmail,
        phone: '999-999-9999',
        status: 'Accepted', // Move to Accepted for conversion later
        interview_notes: 'Exceptional visual aesthetic design skills.'
      })
    });
    assert(updateRes.status === 200, 'PUT /api/applicants/:id returns status 200');
    const updatedApplicant = await updateRes.json();
    assert(updatedApplicant.name === 'Workflow Tester - Edited', 'Applicant name updated correctly');
    assert(updatedApplicant.status === 'Accepted', 'Applicant status updated to Accepted');

    // 5. Applicant search works
    const searchRes = await fetch(`${BASE_URL}/applicants?search=Tester`);
    assert(searchRes.status === 200, 'Search query returns 200');
    const searchedList = await searchRes.json();
    assert(searchedList.some(a => a.id === createdApplicant.id), 'Search returns the newly created applicant');

    // 6. Applicant status filter works
    const filterRes = await fetch(`${BASE_URL}/applicants?status=Accepted`);
    assert(filterRes.status === 200, 'Filter query returns 200');
    const filteredList = await filterRes.json();
    assert(filteredList.every(a => a.status === 'Accepted'), 'All returned applicants have status "Accepted"');

    // 7. Accepted applicant converts into member
    const convertRes = await fetch(`${BASE_URL}/applicants/${createdApplicant.id}/convert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ committee: 'Development' })
    });
    assert(convertRes.status === 201, 'POST /api/applicants/:id/convert returns 201');
    const conversionResult = await convertRes.json();
    assert(conversionResult.member !== undefined, 'Conversion payload contains member details');
    const member = conversionResult.member;
    assert(member.name === 'Workflow Tester - Edited', 'Converted member name matches applicant name');
    assert(member.committee === 'Development', 'Converted member committee matches input');

    // 8. Duplicate conversion is blocked
    const duplicateRes = await fetch(`${BASE_URL}/applicants/${createdApplicant.id}/convert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ committee: 'Development' })
    });
    assert(duplicateRes.status === 400, 'Duplicate conversion request returns 400 Bad Request');
    const duplicateErr = await duplicateRes.json();
    assert(duplicateErr.error !== undefined, 'Duplicate conversion error message present');

    // 9. Member onboarding checklist appears
    const onboardingRes = await fetch(`${BASE_URL}/onboarding/${member.id}`);
    assert(onboardingRes.status === 200, 'GET /api/onboarding/:member_id returns 200');
    const onboardingTasks = await onboardingRes.json();
    assert(onboardingTasks.length > 0, 'Onboarding tasks list contains elements');
    
    // Validate default tasks
    const firstTask = onboardingTasks[0];
    assert(firstTask.status === 'To Do', 'Default onboarding task status is "To Do"');

    // 10. Onboarding checklist toggles
    const toggleRes = await fetch(`${BASE_URL}/onboarding/${firstTask.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Done' })
    });
    assert(toggleRes.status === 200, 'PUT /api/onboarding/:task_id returns 200');
    const updatedTask = await toggleRes.json();
    assert(updatedTask.status === 'Done', 'Task status changed to "Done"');

    // 11. Onboarding progress updates
    const memberDetailsRes = await fetch(`${BASE_URL}/members/${member.id}`);
    assert(memberDetailsRes.status === 200, 'GET /api/members/:id returns 200');
    const memberDetails = await memberDetailsRes.json();
    assert(memberDetails.onboardingProgress > 0, 'Onboarding progress is calculated as greater than 0%');

    // 12. Projects can be created
    const projRes = await fetch(`${BASE_URL}/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Workflow Testing Workspace',
        description: 'Verifying non-AI capabilities.',
        status: 'Active'
      })
    });
    assert(projRes.status === 201, 'POST /api/projects creates a new project workspace (201)');
    const createdProject = await projRes.json();
    assert(createdProject.id !== undefined, 'Project has a valid ID');

    // 13. Members can be assigned to projects
    const assignRes = await fetch(`${BASE_URL}/projects/${createdProject.id}/members`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        member_id: member.id,
        role: 'Primary Lead Developer'
      })
    });
    assert(assignRes.status === 201, 'POST /api/projects/:id/members assigns member to project');
    
    // Verify allocation in project details
    const projDetailRes = await fetch(`${BASE_URL}/projects/${createdProject.id}`);
    const projDetail = await projDetailRes.json();
    assert(projDetail.members.some(m => m.id === member.id), 'Member is present in the project roster');

    // 14. Tasks can be created
    const taskRes = await fetch(`${BASE_URL}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        project_id: createdProject.id,
        title: 'Complete Workflow Validation',
        description: 'Verify standard APIs and DB connections.',
        priority: 'High',
        status: 'To Do',
        assignee_id: member.id,
        due_date: '2026-05-20T23:59:59Z' // Set in the past to test overdue highlighting
      })
    });
    assert(taskRes.status === 201, 'POST /api/tasks creates task successfully (201)');
    const createdTask = await taskRes.json();

    // 15. Task filters work
    const taskFilterRes = await fetch(`${BASE_URL}/tasks?project_id=${createdProject.id}&assignee_id=${member.id}`);
    assert(taskFilterRes.status === 200, 'GET /api/tasks with project and assignee filters returns 200');
    const filteredTasks = await taskFilterRes.json();
    assert(filteredTasks.length === 1 && filteredTasks[0].id === createdTask.id, 'Filter isolates the created task');

    // 16. Overdue tasks are highlighted
    assert(filteredTasks[0].isOverdue === true, 'Task in past with non-Done status has isOverdue flagged true');

    console.log(`\n=== Verification Complete: Passed ${passedCount}/${testCount} tests ===`);
  } catch (err) {
    console.error('System failure during verification:', err);
    process.exitCode = 1;
  }
}

runTests();
