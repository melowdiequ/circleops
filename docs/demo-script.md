# CircleOps Demonstration & Evaluation Script

This script provides evaluators, project managers, and student officers with a step-by-step operational walkthrough of **CircleOps** for Wizards' Circle. It covers applicant recruitment, member onboarding checklist generation, project task breakdown, Kanban reminders, and sandbox chat assistance.

---

## Scenario Overview
You are a student officer using CircleOps to review a new recruitment application, transition them to an active member with a custom onboarding checklist, break down project objectives into actionable tasks, and manage operations tasks using AI nudges.

---

## Step 1: CommandCenter (Dashboard) Overview

1. **Navigate to the Dashboard** (`/`):
   - Observe the metric tiles displaying **Total Applicants**, **Member Count**, **Active Projects**, and **Overdue Tasks**.
   - Review the glassmorphic recent activity feed tracking pipeline transitions, member additions, and task updates.
   - Check the visual layout responsiveness by scaling the browser viewport (observe grid elements folding dynamically into single-column cards on smaller displays).

---

## Step 2: Recruitment & Candidate Summarization

1. **Navigate to the Recruitment Pipeline** (`/applicants`):
   - Select an applicant (e.g., **Alice Smith**) from the searchable list.
2. **Review & Summarize Resume**:
   - In the candidate detailed profile view, locate the **AI Summary Box**.
   - Click the purple **Generate AI Summary** button.
   - Observe the pulsing skeleton loader, followed by a structured paragraph summary detailing the applicant's qualifications and interview fit.
3. **Review and Commit**:
   - Notice that the summary is loaded into an editable text field. Modify the summary to include a custom officer comment (e.g., *"Strong candidate for Web Development."*).
   - Click **Approve and Save** to save the reviewed summary to the SQLite database.

---

## Step 3: Candidate Conversion & Onboarding Checklist

1. **Status Transition**:
   - On the same applicant detail view, update Alice's status dropdown selector to `Accepted`.
2. **Execute Member Conversion**:
   - Click the **Convert to Member** button. Select a focus committee (e.g., **Development**) in the confirmation prompt.
   - Upon successful conversion, note the success alert banner.
3. **Generate Custom Onboarding Tasks**:
   - You will be redirected to Alice Smith's active member detail view (`/members/:id`).
   - Locate the **AI Onboarding Checklist** section. Click **Generate Onboarding Tasks**.
   - Observe the Aurora Teal/Electric Violet bordered preview block displaying three custom onboarding checklist proposals.
4. **Pruning & Batch Commit**:
   - Modify the text of one task (e.g., changing *"Set up Git repository"* to *"Clone circleops-server to local"*).
   - Click **Approve and Save**. Verify that the three checklist items are committed to Alice's active checklist.
   - Click checkmarks to toggle tasks, and watch the onboarding progress bar update.

---

## Step 4: Project Allocation & AI Task Breakdown

1. **Navigate to Project Ecosystem** (`/projects`):
   - Select an active project (e.g., **Website Redesign**).
2. **Allocate Active Members**:
   - In the member list sidebar, select **Alice Smith** and click **Allocate Member**. Verify she is added to the project roster.
3. **Generate Project Milestones**:
   - Click the **AI Task Generator** button in the task board panel.
   - Verify that Gemini generates four structured milestones based on the project description.
   - In the interactive review screen:
     - Change the priority on a milestone.
     - Edit a title name.
     - Click **Approve and Save**.
   - Confirm that the four tasks are bulk-inserted and displayed on the project's task board.

---

## Step 5: Kanban Workspace & Copying Task Reminders

1. **Navigate to Operational Tasks** (`/tasks`):
   - View the project tasks distributed across `To Do`, `In Progress`, and `Done` columns.
   - Locate an overdue task (highlighted with red warning borders and an overdue tag).
2. **Create Slack/Discord Nudge**:
   - Click the **Draft Slack Reminder** button on the target card.
   - Review the modal popup showing the polite, context-aware notification template (e.g., *"Hi Caelum! Just checking in on 'Figma layouts' for 'Website Redesign'..."*).
   - Edit the greeting or details directly inside the text field.
   - Click **Copy to Clipboard**. Close the modal.

---

## Step 6: Operations Sandbox (Wizard Assistant)

1. **Navigate to Wizard Assistant** (`/assistant`):
   - View the modern chat sandbox interface.
   - Enter a custom operational prompt (e.g., *"Draft a welcome note for our new marketing recruits"*).
   - Review the responses. Click the **Copy** shortcut button to capture the template.
   - Click **Clear History** to purge logs.
