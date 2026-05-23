const { GoogleGenerativeAI } = require('@google/generative-ai');

const API_KEY = process.env.GEMINI_API_KEY;
const isMockMode = !API_KEY || API_KEY === 'mock_key_for_setup' || API_KEY === '';

let genAI = null;
if (!isMockMode) {
  genAI = new GoogleGenerativeAI(API_KEY);
}

/**
 * Clean up text returned by Gemini that might be wrapped in markdown code fences.
 */
function parseJsonFromGemini(text) {
  try {
    const cleanText = text
      .replace(/```json/gi, '')
      .replace(/```/g, '')
      .trim();
    return JSON.parse(cleanText);
  } catch (err) {
    console.error('Failed to parse Gemini response as JSON. Raw response:', text);
    throw new Error('AI returned an invalid JSON response structure.');
  }
}

/**
 * Generate applicant summary using Gemini.
 * Strips PII (email, DB IDs) before calling API.
 */
async function generateApplicantSummary(name, phone, resumeUrl, answers) {
  if (isMockMode) {
    // Return realistic mock applicant summary
    return `### Executive Summary for ${name}
- **Background**: Displays strong core interest in joining the Wizards' Circle operational team.
- **Key Experience**: Experience details: "${answers.experience || 'Not specified'}".
- **Visual Portfolio**: Resume link provided (${resumeUrl || 'None'}).
- **Officer Notes Recommendations**: Highly structured, eager, and exhibits strong student leader potential. Recommend proceeding to the final interview stage.

*AI suggestions should be reviewed by an officer before use.*`;
  }

  try {
    console.log('Using Gemini model: gemini-flash-latest');
    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });
    
    const prompt = `You are an operations assistant for Wizards' Circle, a professional student organization.
Provide a professional candidate evaluation summary for an applicant with the following details:
- Name: ${name}
- Phone: ${phone || 'Not provided'}
- Resume Link: ${resumeUrl || 'Not provided'}
- Questionnaire Answers: ${JSON.stringify(answers)}

Requirements:
1. Summarize their experience, key technical/creative strengths, and operational fit.
2. Outline recommended focus questions for their interview panel.
3. Keep the tone professional, concise, and academic.
4. End the summary with exactly this warning note: "*AI suggestions should be reviewed by an officer before use.*"

Do not reference database IDs or email addresses.`;

    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (err) {
    console.error('Gemini API Error (Applicant Summary):', err);
    throw new Error(`AI generation failed: ${err.message}`);
  }
}

/**
 * Generate custom onboarding task lists customized to the member's committee.
 */
async function generateOnboardingPlan(name, committee) {
  if (isMockMode) {
    // Return realistic mock onboarding tasks
    return [
      { task_name: `Complete ${committee} committee orientation checklist`, priority: 'High' },
      { task_name: `Review previous Wizards' Circle ${committee} initiatives and active folders`, priority: 'Medium' },
      { task_name: `Shadow a Senior Officer during a general ${committee} team sync`, priority: 'Low' }
    ];
  }

  try {
    console.log('Using Gemini model: gemini-flash-latest');
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-flash-latest',
      generationConfig: { responseMimeType: 'application/json' }
    });

    const prompt = `You are an operations copilot for Wizards' Circle, a student organization.
We have a new member, ${name}, joining the "${committee}" Committee.
Generate a list of 3 customized, actionable onboarding tasks specific to this committee.

Your response MUST be a JSON array of objects. Do not include markdown wraps or text outside the JSON.
Each object in the array must follow this exact shape:
{
  "task_name": "string (e.g. Set up Figma tools, Review the Marketing style guide)",
  "priority": "High" | "Medium" | "Low"
}

Do not include any email addresses or database IDs in the task names.`;

    const result = await model.generateContent(prompt);
    return parseJsonFromGemini(result.response.text());
  } catch (err) {
    console.error('Gemini API Error (Onboarding Plan):', err);
    throw new Error(`AI generation failed: ${err.message}`);
  }
}

/**
 * Propose tasks for a project based on project name and description.
 */
async function generateProjectBreakdown(projectName, description) {
  if (isMockMode) {
    // Return realistic mock project tasks
    return [
      { title: 'Define project scope and deliverables document', description: 'Outline deadlines, target stakeholders, and success indicators.', priority: 'High' },
      { title: 'Draft visual design assets and prototypes', description: 'Create style palettes, layouts, and initial mockups for review.', priority: 'Medium' },
      { title: 'Set up development repository and staging environment', description: 'Initialize Git, configure build parameters, and deploy basic skeleton.', priority: 'High' },
      { title: 'Conduct final officer review and sign-off', description: 'Demonstrate project functionality and gather officer approvals.', priority: 'Low' }
    ];
  }

  try {
    console.log('Using Gemini model: gemini-flash-latest');
    const model = genAI.getGenerativeModel({
      model: 'gemini-flash-latest',
      generationConfig: { responseMimeType: 'application/json' }
    });

    const prompt = `You are an operations assistant for Wizards' Circle.
We are launching a new project workspace: "${projectName}".
Description: ${description || 'No description provided.'}

Suggest a list of 4 actionable project tasks to initialize this project.
Your response MUST be a JSON array of objects. Do not include markdown wraps or text outside the JSON.
Each object in the array must follow this exact shape:
{
  "title": "string (brief task title)",
  "description": "string (details of the task)",
  "priority": "High" | "Medium" | "Low"
}

Do not include any database IDs or sensitive information in your output.`;

    const result = await model.generateContent(prompt);
    return parseJsonFromGemini(result.response.text());
  } catch (err) {
    console.error('Gemini API Error (Project Breakdown):', err);
    throw new Error(`AI generation failed: ${err.message}`);
  }
}

/**
 * Draft a polite reminder for an overdue task.
 */
async function generateTaskReminder(taskTitle, taskDesc, assigneeName, projectName, dueDate) {
  if (isMockMode) {
    return `Hey ${assigneeName || 'there'}! Hope you're having a great day. Just a gentle nudge regarding the task **"${taskTitle}"** under the **${projectName || 'Wizards\' Circle'}** workspace. It was scheduled for completion on **${dueDate ? new Date(dueDate).toLocaleDateString() : 'recently'}**.

If you're facing any blockers or need additional support from the team, please let us know so we can coordinate! Thanks for all your hard work! 🌟

*AI suggestions should be reviewed by an officer before use.*`;
  }

  try {
    console.log('Using Gemini model: gemini-flash-latest');
    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

    const prompt = `You are an operations helper for Wizards' Circle, a student organization.
Draft a polite, encouraging, and friendly Slack/Discord reminder message for an overdue task:
- Task: "${taskTitle}"
- Description: "${taskDesc || 'No description'}"
- Assignee: "${assigneeName || 'Officer'}"
- Project Workspace: "${projectName || 'Wizards\' Circle Initiative'}"
- Due Date: "${dueDate || 'N/A'}"

Requirements:
1. Address the assignee by name in a warm student-leader tone.
2. Politely nudge them about the overdue deadline without sounding overly strict.
3. Suggest that they reach out if they have blockers or need support.
4. Keep the message concise (1-2 paragraphs max).
5. End the draft message with exactly this warning note: "*AI suggestions should be reviewed by an officer before use.*"

Do not include emails, database IDs, or sensitive PII.`;

    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (err) {
    console.error('Gemini API Error (Task Reminder):', err);
    throw new Error(`AI generation failed: ${err.message}`);
  }
}

/**
 * Wizard Assistant chat sandbox conversation.
 */
async function chatSandbox(message, history) {
  if (isMockMode) {
    return `Hello! I'm your Wizards' Circle operations co-pilot. I am currently running in **offline sandbox mode** because there is no live Gemini API key configured. 

How can I help you coordinate our recruitment, onboarding, projects, or tasks today? Just as a reminder:

*AI suggestions should be reviewed by an officer before use.*`;
  }

  try {
    console.log('Using Gemini model: gemini-flash-latest');
    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });
    
    // Convert custom history object array to Gemini format
    const contents = [];
    
    // Add system instruction context
    contents.push({
      role: 'user',
      parts: [{ text: "You are the CircleOps Wizard Assistant, a helpful AI operations helper for Wizards' Circle (a student organization). You help officers draft emails, organize events, structure projects, and manage administrative task loads. Adopt a supportive, collaborative, and subtly magical tone (e.g. referencing circles, team alchemy, and organizing spells) but remain professional. Do not refer to database IDs. STRICT RULES: You must only answer questions directly related to Wizards' Circle operations, recruitment, onboarding, projects, events, tasks, and student org coordination. If a user asks an unrelated question (such as general knowledge, programming other systems, math, non-org creative writing, etc.), you must politely refuse and explain that you are specialized only in Wizards' Circle operations. End all responses with: '*AI suggestions should be reviewed by an officer before use.*'" }]
    });
    contents.push({
      role: 'model',
      parts: [{ text: "Understood. I am ready to assist the officers of Wizards' Circle with their operations." }]
    });

    history.forEach(item => {
      contents.push({
        role: item.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: item.text }]
      });
    });

    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const result = await model.generateContent({ contents });
    return result.response.text();
  } catch (err) {
    console.error('Gemini API Error (Chat Sandbox):', err);
    throw new Error(`AI generation failed: ${err.message}`);
  }
}

module.exports = {
  isMockMode,
  generateApplicantSummary,
  generateOnboardingPlan,
  generateProjectBreakdown,
  generateTaskReminder,
  chatSandbox
};
