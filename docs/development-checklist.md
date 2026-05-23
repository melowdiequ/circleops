# Development Checklist: CircleOps Implementation Plan

This checklist outlines the progressive phases for building **CircleOps** for the **Wizards' Circle** organization. It details the task names, corresponding modules/files, acceptance criteria, and completion checkboxes.

---

## Phase 1: Project Setup

| Task Name | Related File/Module | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: |
| **Configure Root Workspace** | `wizards-circle/package.json` | Set up root package manager to launch client and server concurrently using `concurrently`. | `[x]` |
| **Vite + React Setup** | `wizards-circle/client/` | Initialize frontend client bootstrapped with React and Vite. Check that build and dev launch runs smoothly. | `[x]` |
| **Express Backend Setup** | `wizards-circle/server/` | Initialize node backend, configure server folder structure and install required libraries (`express`, `sqlite3`, `dotenv`, `cors`, `@google/generative-ai`). | `[x]` |
| **Tailwind CSS Installation** | `client/tailwind.config.js` | Configure Tailwind directives in frontend. Establish core HSL design colors (Midnight Slate, Electric Violet, Aurora Teal) matching design specifications. | `[x]` |

---

## Phase 2: Database Setup

| Task Name | Related File/Module | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: |
| **SQLite Connector Configuration** | `server/database/db.js` | Write SQLite database adapter helper that initializes connection pool and enables foreign key constraints (`PRAGMA foreign_keys = ON`). | `[x]` |
| **Schema Creation Script** | `server/database/schema.sql` | Write initialization script that builds the 6 core tables (`applicants`, `members`, `onboarding_tasks`, `projects`, `project_members`, `tasks`) with appropriate constraints. | `[x]` |
| **Database Seeding Utility** | `server/database/seed.js` | Script that inserts mock candidates, members, active projects, and task items for testing without duplicate primary key collisions. | `[x]` |

---

## Phase 3: Backend API Implementation

| Task Name | Related File/Module | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: |
| **Server Entry Point Setup** | `server/server.js` | Express app running, mounting JSON body parsers, CORS headers, api routers, and listening to configured `PORT`. | `[x]` |
| **Applicant REST Routes** | `server/routes/applicants.js` | CRUD APIs supporting index query search, profile retrieval, updates, deletion, and candidate state transitions. | `[x]` |
| **Member & Onboarding Routes** | `server/routes/members.js` | Roster retrieval APIs, manual onboardings, member updates, checklist queries, and onboarding task status flips. | `[x]` |
| **Projects & Project Members Routes** | `server/routes/projects.js` | Project profile CRUD, metadata updates, and member project assignment controls. | `[x]` |
| **Task Management Routes** | `server/routes/tasks.js` | CRUD API endpoints targeting tasks, priority edits, status changes, and assignments. | `[x]` |
| **Server Validation Middleware** | `server/routes/` (inline) | Input payload shape verification validating parameters (e.g. emails, statuses: `Applied`, `Screening` etc.) returning `400 Bad Request`. | `[x]` |

---

## Phase 4: Frontend Layout & Theme

| Task Name | Related File/Module | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: |
| **App Shell Layout** | `client/src/components/Sidebar.jsx` | Navigation panel containing links, logo section, active page tracking, and mobile responsiveness toggles. | `[x]` |
| **Theme & Glassmorphic Custom Styles** | `client/src/index.css` | Define custom root tokens, keyframe pulse animations for loading skeletons, and utility glassmorphic styles. | `[x]` |
| **Context State Management** | `client/src/context/` | Setup auth details container, toast alert notification managers, and dark/light color scheme switches. | `[x]` |

---

## Phase 5: Applicants Module

| Task Name | Related File/Module | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: |
| **Applicant Pipeline Board** | `client/src/pages/Applicants.jsx` | Board or list view showing card decks mapped under recruitment columns. Filters on search text and status dropdown. | `[x]` |
| **Applicant Profile Panel** | `client/src/pages/ApplicantDetail.jsx` | Form rendering questionnaire data, contact details, interview scorecards, notes logger, and status modification trigger. | `[x]` |
| **Status Transition Selector** | `client/src/components/StatusPicker.jsx` | Control selector restricting transition path flow sequentially (`Applied` $\rightarrow$ `Screening` $\rightarrow$ `Interview` $\rightarrow$ `Accepted`/`Rejected`). | `[x]` |

---

## Phase 6: Members and Onboarding Module

| Task Name | Related File/Module | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: |
| **Member Directory Board** | `client/src/pages/Members.jsx` | Roster of active members showing profile tiles (avatar, committee tag, email, task load score). | `[x]` |
| **Member Detail & Checklist Hub** | `client/src/pages/MemberDetail.jsx` | Layout tracking member roles, active projects, and list of completed/pending onboarding tasks with status check boxes. | `[x]` |
| **AI Preview Checklist Drawer** | `client/src/components/AIOnboardingPreview.jsx` | Sidebar or modal rendering Gemini proposed checklist items inside editable input rows before committing to database. | `[ ]` |

---

## Phase 7: Projects Module

| Task Name | Related File/Module | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: |
| **Projects Overview Directory** | `client/src/pages/Projects.jsx` | Grid cards highlighting active projects, status badges (`Planning`, `Active`, etc.), and current progress bars. | `[x]` |
| **Project Details Console** | `client/src/pages/ProjectDetail.jsx` | Dashboard showing descriptive outlines, timeline metrics, assigned resource directory, and contextual task board integrations. | `[x]` |
| **Project Allocation Manager** | `client/src/components/ProjectMembers.jsx` | Input chips enabling simple inclusion/exclusion of organization members on a project roster. | `[x]` |

---

## Phase 8: Tasks Module

| Task Name | Related File/Module | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: |
| **Kanban Tasks Board** | `client/src/pages/Tasks.jsx` | Drag-and-drop or status selector board grouping tasks (`To Do`, `In Progress`, `Done`) containing priority tag alerts. | `[x]` |
| **Task Details Modal Form** | `client/src/components/TaskModal.jsx` | Modal overlay supporting description changes, subtask checkbox insertions, priority transitions, and assignee selector. | `[x]` |
| **Reminder Draft Trigger Component** | `client/src/components/AIReminderPreview.jsx` | UI interface loaded with draft message returned from Gemini API, showing copy buttons for manual channel messaging. | `[ ]` |

---

## Phase 9: Dashboard

| Task Name | Related File/Module | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: |
| **Dashboard Page Setup** | `client/src/pages/Dashboard.jsx` | Main view displaying user greet strings, core summary counts, active pipelines, and warning panels. | `[x]` |
| **Metric Indicators Row** | `client/src/components/MetricCards.jsx` | Card layout showing numerical calculations for applicant volume, project completion rates, and active task delays. | `[x]` |
| **Activity Trends Grid** | `client/src/components/DashboardCharts.jsx` | Graphical components visualizing applicant processing volumes and project checklist completion trends. | `[x]` |

---

## Phase 10: Gemini AI Features

| Task Name | Related File/Module | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: |
| **Gemini Client Service** | `server/services/gemini.js` | Integration wrapper parsing environment parameters, injecting JSON schemas, sanitizing user PII, and handling API errors. | `[x]` |
| **Applicant Resume Summarizer** | `/api/applicants/:id/summarize` | LLM returns a structured core summary of candidate questionnaire and resume text, rendered in an editable container. | `[x]` |
| **Onboarding List Maker** | `/api/members/:id/onboarding/generate` | Generates a custom task list customized to the member's committee. Renders inside the editable review container. | `[x]` |
| **Project Task Breakdown** | `/api/projects/:id/tasks/generate` | Breaks down project briefs into a structured task array. Officers can review, edit, add, or delete tasks in the preview. | `[x]` |
| **Task Reminder Helper** | `/api/tasks/:id/reminder` | Generates a polite, context-aware nudge message for overdue tasks. Output is editable and ready to be copied. | `[x]` |
| **Wizard Assistant Sandbox** | `client/src/pages/WizardAssistant.jsx` | Interactive chatbot container allowing officers to run custom prompts with preconfigured operational shortcut buttons. | `[x]` |

---

## Phase 11: Documentation Polish

| Task Name | Related File/Module | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: |
| **Readme Guidelines Integration** | `README.md` | Create root readme with setup instructions, backend env properties, dev launch workflows, and DB migration guides. | `[x]` |
| **Code Annotation Check** | All Source Files | Audit codebase ensuring that functions contain detailed explanatory JSDoc annotations and clean comments. | `[x]` |

---

## Phase 12: Testing and Bug Fixing

| Task Name | Related File/Module | Acceptance Criteria | Status |
| :--- | :--- | :--- | :---: |
| **API Integrity Tests** | `server/tests/` | Route simulation tests validating input parameters, response structures, database behaviors, and validation failure returns. | `[x]` |
| **Vite Bundle Validation** | `client/` | Successfully compile production assets (`npm run build`) and fix any code warnings or build errors. | `[x]` |
| **Gemini Failure Safe-Falls** | `/services/gemini.js` | Edge case validation ensuring timeout recoveries, rate limit handle alerts, and database backup defaults when API returns errors. | `[x]` |
