# Product Requirements Document (PRD): CircleOps

## 1. Document Overview
This document outlines the product requirements for **CircleOps**, the internal operations management system for **Wizards' Circle**. It serves as the single source of truth for the system's features, boundaries, user flows, and operational parameters.

---

## 2. Product Name & Organization Context
*   **Product Name:** CircleOps
*   **Organization:** Wizards' Circle (a student organization)
*   **Branding Restriction:** Do not use "NU" or any variation of university-specific initials in the naming, UI, or branding.

---

## 3. Problem Statement
Wizards' Circle operates as a highly active, student-run organization. However, the organization's officers face several operational inefficiencies:
1.  **Fragmented Recruitment:** Managing applicant spreadsheets, scheduling interviews, and tracking applicant statuses across disjointed tools leads to data loss and delays.
2.  **Disorganized Onboarding:** Once accepted, converting applicants to active members and tracking their onboarding checklist completion is manually driven and error-prone.
3.  **Siloed Project and Task Management:** Monitoring active projects, assigning roles, tracking subtasks, and keeping up with deadlines relies on ad-hoc messaging, causing missed deadlines.
4.  **Underutilized AI Capabilities:** Officers spend too much time drafting messages, summarizing applicant resumes, and breaking down projects into tasks, while modern LLM capabilities (like the Gemini API) could safely speed up these workflows if integrated securely.

---

## 4. Goals and Non-Goals

### Goals
*   Provide a single, unified, modern dashboard interface (CircleOps) to manage the entire lifecycle of applicants, members, projects, and tasks.
*   Automate administrative boilerplate using the Gemini API (e.g., generating task lists, summarizing applicants, and drafting reminders).
*   Enforce a "human-in-the-loop" framework where officers must review, edit, and approve all AI-suggested actions before they commit to the database.
*   Deliver a responsive, professional, and visually premium interface that utilizes subtle, modern "magical" accents to represent the Wizards' Circle brand.

### Non-Goals
*   CircleOps is **not** a public-facing website. It is an internal operations system accessible only to authenticated student officers.
*   CircleOps will **not** automatically send emails, Slack messages, or Discord messages directly to candidates/members. It will generate *draft text* that officers must manually review and send.
*   CircleOps will **not** make automatic hiring, rejection, or task assignment decisions. All transitions and updates must be executed by an officer.
*   CircleOps will **not** integrate third-party payment gateways, budget trackers, or merchandise stores for this version.

---

## 5. Target Users & User Personas

### Target Users
The system is designed for **Wizards' Circle Officers** (Executive Board members, Committee Chairs, and Project Managers) who need to coordinate recruitment, member progress, and project deliverables.

### User Personas

| Persona Name | Role | Core Goal | Key Pain Point |
| :--- | :--- | :--- | :--- |
| **Aris V.** | President / Exec Director | Oversee high-level organization health, approve final recruitment lists, and check member retention metrics. | Hard to get a single dashboard view of how many applicants are in the pipeline vs. project completion rates. |
| **Beatrix L.** | Recruitment Lead | Review applicants, run interviews, assign onboarding tasks, and convert accepted candidates. | Copy-pasting candidate info, writing candidate summaries, and manually keeping track of who completed their onboarding. |
| **Caelum T.** | Project Manager | Break down major initiatives into tasks, assign tasks to members, and write progress update summaries. | Creating detailed subtask breakdowns for new projects feels repetitive and takes hours every week. |

---

## 6. Core Features

### 1. Dashboard Metrics
*   **Recruitment Funnel:** Visual breakdown of candidates across statuses (Applied, Screening, Interview, Accepted, Rejected).
*   **Active Project Summary:** Progress bars indicating task completion rates for active projects.
*   **Pending Officer Actions:** Quick links to unreviewed AI-generated onboarding lists, draft reminders, and pending applicant evaluations.

### 2. Applicant Management
*   **Applicant Directory:** A searchable and filterable list of all applicants.
*   **Applicant Status Transitions:** Visual workflow to move candidates sequentially through: `Applied` $\rightarrow$ `Screening` $\rightarrow$ `Interview` $\rightarrow$ `Accepted`/`Rejected`.
*   **Applicant Profile:** A detailed view showcasing application inputs, interview notes, and the **AI-Generated Summary**.

### 3. Applicant-to-Member Conversion & Onboarding
*   **Conversion Action:** A clear "Convert to Member" action for applicants in the `Accepted` state, which automatically creates their profile in the members table.
*   **Onboarding Checklist Generator:** Onboarding-specific tasks generated dynamically based on the member’s focus areas (e.g., Marketing, Dev, Design) and reviewed by the officer before activation.

### 4. Member Management
*   **Member Directory:** Searchable directory showing roles, committee alignments, and contact info.
*   **Member Profile:** Displays the individual's contact details, active projects, assigned tasks, and onboarding checklist progress.

### 5. Project & Task Tracking
*   **Project Profiles:** Tracking name, description, timeline, status (`Planning`, `Active`, `Completed`, `On Hold`), and project members.
*   **Task Board:** Kanban or list view of tasks partitioned by status (`To Do`, `In Progress`, `Done`) and prioritized by (`Low`, `Medium`, `High`).
*   **Subtask/Checklist management:** Ability to attach checklist items to individual tasks.

### 6. Gemini-Powered Wizard Assistant
*   **Context-Aware Operations Copilot:** A chat assistant page where officers can type operational queries (e.g., "Help me draft a welcome email for our new design recruits", "Suggest a project structure for our annual hackathon").
*   **AI Action Prompter:** Custom pre-configured prompts that output structured action items which can be directly edited and copied.

---

## 7. User Stories

1.  *As Beatrix (Recruitment Lead),* I want to see a concise summary of an applicant's resume and application responses so that I can quickly prep for their interview without reading pages of raw text.
2.  *As Beatrix (Recruitment Lead),* I want to convert an accepted applicant to a member with one click and generate a custom onboarding plan, so that onboarding tasks are customized for their committee.
3.  *As Caelum (Project Manager),* I want the AI to propose a list of subtasks for a new project so that I can quickly review, modify, and assign tasks instead of creating them one-by-one from scratch.
4.  *As Caelum (Project Manager),* I want to draft a polite reminder message for an overdue task using AI so that I can easily copy and paste it to our communication channel.
5.  *As Aris (Exec Director),* I want to view a central dashboard showing the recruitment pipeline and project progress so that I can understand the organization’s current health at a glance.

---

## 8. Functional Requirements

### FR-1: Recruitment & Pipeline Management
*   The system **must** support the five applicant statuses: `Applied`, `Screening`, `Interview`, `Accepted`, and `Rejected`.
*   The system **must** allow manual editing of candidate information, interview notes, and scorecards.
*   The system **must** prevent applicants from bypassing statuses without manual confirmation.

### FR-2: Member Onboarding
*   The system **must** create a new member record when an applicant status is changed to `Accepted` and the officer triggers "Convert to Member".
*   The system **must** load a default set of onboarding tasks (e.g., "Sign code of conduct", "Join Slack") and allow officers to add custom AI-suggested onboarding tasks.

### FR-3: Project and Task Coordination
*   The system **must** support the four project statuses: `Planning`, `Active`, `Completed`, and `On Hold`.
*   Tasks **must** support three priorities: `Low`, `Medium`, and `High`, and three statuses: `To Do`, `In Progress`, and `Done`.
*   The system **must** allow multiple members to be assigned to a single project, and individual members to be assigned to specific tasks.

### FR-4: Gemini AI Integration
*   The system **must** provide the following distinct AI operations:
    1.  **Applicant AI Summary:** Summarizes candidate details.
    2.  **Onboarding Plan Generator:** Creates tailored task checklists.
    3.  **Project Task Breakdown:** Breaks down a project description into actionable database tasks.
    4.  **Task Reminder Draft:** Generates reminder notifications for overdue tasks.
    5.  **Wizard Assistant Chat:** A conversational sandbox for general operational prompts.

---

## 9. Non-Functional Requirements

### NFR-1: User Interface & Performance
*   **Page Load Speed:** Dashboard and list pages must load within 1.5 seconds under typical network speeds.
*   **Responsive Layout:** The application must scale gracefully from mobile displays (minimum width 360px) to desktop monitors.
*   **Visual Continuity:** The UI must maintain a professional theme featuring subtle glassmorphic elements, modern gradients, and circular/glow details, and completely avoid cartoonish assets.

### NFR-2: Reliability & Security
*   **Session Security:** User authentication is mandatory. Unauthenticated users must be redirected to the login page.
*   **Data Integrity:** Foreign key integrity must be enforced in the database (e.g., deleting a project should handle dependent tasks by cascade or deletion blocks).
*   **API Privacy:** The server must not log private candidate fields (like emails or phone numbers) to the command-line console or database logs.

---

## 10. AI & Responsible AI Requirements
To prevent hallucinations, data leakage, and unintended automation bias, the system enforces the following boundaries:

*   **No Auto-Persistence:** AI outputs must not write directly to the database. They must be loaded into a "Proposed State" UI container where the officer has the option to modify fields before saving.
*   **Data Sandboxing:** Only send fields that are relevant to the generation. For example, do not send candidate phone numbers, addresses, or sensitive personal data to the Gemini API. Only send application responses and resume texts.
*   **No Automated Decisions:** The AI is strictly barred from automatically assigning status labels like `Accepted` or `Rejected` to candidates. The final status transitions are exclusively manual.
*   **Server-Side Credentials:** The frontend React code must never contain the `GEMINI_API_KEY`. All Gemini queries must go through Express controllers which append the key server-side.

---

## 11. Success Metrics
The effectiveness of CircleOps will be tracked using the following indicators:
*   **Onboarding Completion Rate:** Decrease in the time taken for newly accepted members to finish their onboarding checklist (Target: < 7 days).
*   **Task Management Velocity:** Increase in tasks resolved per week.
*   **Recruitment Processing Time:** Reduction in time spent per applicant review during the screening phase (Target: 30% time savings).
*   **Operational Retention:** 100% of executive officers active on the platform.

---

## 12. MVP Scope (Minimum Viable Product)
The initial release will focus on delivering the core workflows:
*   Dashboard displaying recruitment numbers and project lists.
*   Applicant index page with status filters and detailed profiles.
*   Candidate summary generator (Gemini) on the applicant detail page.
*   Manual conversion to Member with basic onboarding lists.
*   Task boards with basic CRUD operations.
*   Wizard Assistant chat page.

---

## 13. Future Improvements
*   **Calendar Integration:** Auto-schedule applicant interviews using Google Calendar API.
*   **Notification Dispatch:** Push notification alerts or Slack webhooks triggered upon officer approval of task drafts.
*   **Analytics Reports:** Rich recruitment funnel metrics and historical member participation graphs exported as CSV or PDF files.
