# System Design Document (SDD): CircleOps

## 1. System Overview
CircleOps is structured as a lightweight, single-server web application separating its concerns between a React client and an Express backend. It utilizes an embedded SQLite database for local data management, ensuring easy setup, maintenance, and zero-cost hosting requirements.

```
+-------------------------------------------------------------+
|                       FRONTEND (React)                      |
|                                                             |
|   +--------------+   +-------------------+   +----------+   |
|   |  Components  |---| State Management  |---|  Styles  |   |
|   |  (Dashboard, |   | (Context, Hooks)  |   | (Tailwind|   |
|   |  AI Previews)|   +-------------------+   |   CSS)   |   |
|   +--------------+             |             +----------+   |
+--------------------------------|----------------------------+
                                 | HTTP REST APIs
                                 v
+-------------------------------------------------------------+
|                      BACKEND (Express)                      |
|                                                             |
|   +--------------+   +-------------------+   +----------+   |
|   |  API Routes  |---|    Controllers    |---| Middleware |   |
|   | (Endpoints)  |   | (Request Handlers)|   | (Auth,   |   |
|   +--------------+   +-------------------+   | Validate)|   |
|          |                     |             +----------+   |
|          |                     |                            |
|          v                     v                            |
|   +--------------+   +-------------------+                  |
|   | SQLite DB    |   | Gemini Connector  |                  |
|   |  (Database)  |   | (Server-Side Key) |                  |
|   +--------------+   +-------------------+                  |
+--------------------------------|----------------------------+
                                 | HTTPS / JSON
                                 v
                    +--------------------------+
                    |    Google Gemini API     |
                    +--------------------------+
```

---

## 2. Frontend Architecture
The frontend is constructed using **React** built with **Vite** for rapid development builds.

### Key Directories & Core Modules
*   `/src/components`: UI components (Buttons, Inputs, Cards, Glow-containers, AI preview modals).
*   `/src/pages`: Page components representing application views (Dashboard, Members, Projects, Tasks, Assistant).
*   `/src/hooks`: Data-fetching hooks encapsulating state management, pagination, and error responses.

### State & Flow Management
*   **Local State:** Managed using standard React `useState` and `useReducer` hooks.
*   **Global Context:** Used for authentication sessions, theme configuration, and notifications.
*   **AI Approval Container:** A dedicated UI state that temporarily stores AI JSON payloads, mapping them to editable input forms so that users can review and modify data before dispatching a database-write API request.

---

## 3. Backend Architecture
The backend is a **Node.js** server utilizing the **Express** framework.

### Service Layout
*   `server.js`: Initializes database tables, mounts routes, configures global error handlers, and listens on the configured port.
*   `/routes`: Decouples routes into functional domains (applicants, members, projects, tasks, assistant).
*   `/controllers`: Orchestrates inputs, performs schema validation, triggers backend models, and interfaces with the Gemini service.
*   `/services/gemini.js`: Wraps Google's official Gemini API client. It loads the `GEMINI_API_KEY` from local environment variables, manages prompts, and coerces outputs into structural JSON outputs.

---

## 4. Database Design (SQLite)
The relational schema leverages foreign key constraints to represent recruitment structures, member roles, and project execution trees.

```mermaid
erDiagram
    applicants ||--o| members : "converts_to"
    members ||--o{ onboarding_tasks : "completes"
    members ||--o{ project_members : "assigned_to"
    projects ||--o{ project_members : "comprises"
    projects ||--o{ tasks : "contains"
    members ||--o{ tasks : "assignee"

    applicants {
        INTEGER id PK
        TEXT name
        TEXT email
        TEXT phone
        TEXT resume_url
        TEXT application_answers
        TEXT status
        TEXT interview_notes
        TEXT ai_summary
        DATETIME created_at
        DATETIME updated_at
    }

    members {
        INTEGER id PK
        INTEGER applicant_id FK "nullable"
        TEXT name
        TEXT email
        TEXT role
        TEXT committee
        DATETIME joined_at
    }

    onboarding_tasks {
        INTEGER id PK
        INTEGER member_id FK
        TEXT task_name
        TEXT status
        TEXT priority
        DATETIME created_at
    }

    projects {
        INTEGER id PK
        TEXT name
        TEXT description
        TEXT status
        DATETIME created_at
        DATETIME updated_at
    }

    project_members {
        INTEGER project_id FK
        INTEGER member_id FK
        TEXT role
    }

    tasks {
        INTEGER id PK
        INTEGER project_id FK
        TEXT title
        TEXT description
        TEXT priority
        TEXT status
        INTEGER assignee_id FK "nullable"
        DATETIME due_date "nullable"
        DATETIME created_at
        DATETIME updated_at
    }
```

### Table Definitions & Datatypes

#### `applicants`
Holds recruitment profiles. Statuses: `Applied`, `Screening`, `Interview`, `Accepted`, `Rejected`.
*   `id`: INTEGER PRIMARY KEY AUTOINCREMENT
*   `name`: TEXT NOT NULL
*   `email`: TEXT NOT NULL UNIQUE
*   `phone`: TEXT
*   `resume_url`: TEXT
*   `application_answers`: TEXT (Structured JSON storing answers to application questions)
*   `status`: TEXT NOT NULL DEFAULT 'Applied'
*   `interview_notes`: TEXT
*   `ai_summary`: TEXT
*   `created_at`: DATETIME DEFAULT CURRENT_TIMESTAMP
*   `updated_at`: DATETIME DEFAULT CURRENT_TIMESTAMP

#### `members`
Active student roster converted from accepted applicants or manually inserted.
*   `id`: INTEGER PRIMARY KEY AUTOINCREMENT
*   `applicant_id`: INTEGER UNIQUE, FOREIGN KEY REFERENCES `applicants(id)` ON DELETE SET NULL
*   `name`: TEXT NOT NULL
*   `email`: TEXT NOT NULL UNIQUE
*   `role`: TEXT NOT NULL DEFAULT 'Member'
*   `committee`: TEXT NOT NULL
*   `joined_at`: DATETIME DEFAULT CURRENT_TIMESTAMP

#### `onboarding_tasks`
Checklist items tracking onboarding steps for converted members. Statuses: `To Do`, `Done`.
*   `id`: INTEGER PRIMARY KEY AUTOINCREMENT
*   `member_id`: INTEGER NOT NULL, FOREIGN KEY REFERENCES `members(id)` ON DELETE CASCADE
*   `task_name`: TEXT NOT NULL
*   `status`: TEXT NOT NULL DEFAULT 'To Do'
*   `priority`: TEXT NOT NULL DEFAULT 'Medium'
*   `created_at`: DATETIME DEFAULT CURRENT_TIMESTAMP

#### `projects`
Organization initiatives. Statuses: `Planning`, `Active`, `Completed`, `On Hold`.
*   `id`: INTEGER PRIMARY KEY AUTOINCREMENT
*   `name`: TEXT NOT NULL
*   `description`: TEXT
*   `status`: TEXT NOT NULL DEFAULT 'Planning'
*   `created_at`: DATETIME DEFAULT CURRENT_TIMESTAMP
*   `updated_at`: DATETIME DEFAULT CURRENT_TIMESTAMP

#### `project_members`
Many-to-many junction joining members to the projects they are collaborating on.
*   `project_id`: INTEGER NOT NULL, FOREIGN KEY REFERENCES `projects(id)` ON DELETE CASCADE
*   `member_id`: INTEGER NOT NULL, FOREIGN KEY REFERENCES `members(id)` ON DELETE CASCADE
*   *Composite Primary Key*: `(project_id, member_id)`
*   `role`: TEXT DEFAULT 'Contributor'

#### `tasks`
Work items assigned within projects. Priorities: `Low`, `Medium`, `High`. Statuses: `To Do`, `In Progress`, `Done`.
*   `id`: INTEGER PRIMARY KEY AUTOINCREMENT
*   `project_id`: INTEGER NOT NULL, FOREIGN KEY REFERENCES `projects(id)` ON DELETE CASCADE
*   `title`: TEXT NOT NULL
*   `description`: TEXT
*   `priority`: TEXT NOT NULL DEFAULT 'Medium'
*   `status`: TEXT NOT NULL DEFAULT 'To Do'
*   `assignee_id`: INTEGER, FOREIGN KEY REFERENCES `members(id)` ON DELETE SET NULL
*   `due_date`: DATETIME
*   `created_at`: DATETIME DEFAULT CURRENT_TIMESTAMP
*   `updated_at`: DATETIME DEFAULT CURRENT_TIMESTAMP

---

## 5. API Route Design

All endpoints are prefixed with `/api`. Payload schemas and outputs are detailed below.

### Applicant Routes
*   `GET /api/applicants` - Lists all applicants (supports status, name, and search filters).
*   `GET /api/applicants/:id` - Detailed applicant profile.
*   `POST /api/applicants` - Submits a new applicant.
*   `PUT /api/applicants/:id` - Updates details, statuses, or notes.
*   `DELETE /api/applicants/:id` - Deletes candidate history.
*   `POST /api/applicants/:id/summarize` - Sends applicant answers and resumes to Gemini. Returns a JSON object containing a structured summary.
*   `POST /api/applicants/:id/convert` - Converts applicant status to `Accepted` (if not already), creates a `members` record, and returns the converted member object.

### Member & Onboarding Routes
*   `GET /api/members` - Roster of current active members.
*   `GET /api/members/:id` - Complete member details, active projects, and onboarding progression.
*   `PUT /api/members/:id` - Updates name, email, committee, or leadership role.
*   `GET /api/members/:id/onboarding` - Pulls onboarding checklist tasks.
*   `POST /api/members/:id/onboarding/generate` - Calls Gemini to analyze the member's committee assignments and outputs a custom list of proposed tasks. Returns:
    ```json
    {
      "tasks": [
        { "task_name": "Join #design Slack channel", "priority": "High" },
        { "task_name": "Review branding guidelines", "priority": "Medium" }
      ]
    }
    ```
*   `POST /api/members/:id/onboarding/tasks` - Saves the approved onboarding tasks list to the database.
*   `PUT /api/members/:id/onboarding/tasks/:taskId` - Marks tasks as `Done` or `To Do`.

### Project & Task Routes
*   `GET /api/projects` - Retrieves all projects.
*   `POST /api/projects` - Creates a project record.
*   `GET /api/projects/:id` - Project summary with assigned members and task completion progress.
*   `PUT /api/projects/:id` - Updates project meta details or status.
*   `DELETE /api/projects/:id` - Removes project and associated tasks.
*   `POST /api/projects/:id/tasks/generate` - Feeds project context to Gemini to break it down. Returns:
    ```json
    {
      "tasks": [
        { "title": "Design Landing Page Mockup", "description": "Create high fidelity designs in Figma.", "priority": "High" },
        { "title": "Set up Tailwind Configuration", "description": "Install Tailwind and configure design tokens.", "priority": "Medium" }
      ]
    }
    ```
*   `POST /api/tasks` - Creates an individual task manually or saves bulk tasks after AI review.
*   `PUT /api/tasks/:id` - Updates status, priority, description, or assignee.
*   `DELETE /api/tasks/:id` - Removes the task.
*   `POST /api/tasks/:id/reminder` - Looks up task name, assignee details, and project context. Requests Gemini to draft a message template. Returns:
    ```json
    {
      "draftText": "Hi Beatrix! Just checking in on the 'Design Landing Page Mockup' task for the new website. Let us know if you need help."
    }
    ```

### Assistant Routes
*   `POST /api/assistant/chat` - Generic chatbot interface. Receives user message history and returns conversational responses from Gemini.

---

## 6. Gemini AI Integration Flow
Gemini interactions follow a strict pipeline to prevent security risks and formatting anomalies:

```
[UI Trigger] 
     |
     v
[Frontend API Dispatch] 
     |
     v
[Express Controller] ---> [Resolve DB Entities (e.g. Applicant info)]
                                 |
                                 v
                         [Build System Prompt] 
                         - Inject strict JSON schema instructions
                         - Strip candidate PII (e.g. phone, address)
                                 |
                                 v
                         [Call Gemini SDK] 
                                 |
                                 v
                         [Receive Output String]
                                 |
                                 v
                         [Validate JSON Structure]
                         - If invalid, attempt self-repair or fail safe
                                 |
                                 v
[Return HTTP 200 JSON] <---------+
     |
     v
[Render in UI Editable Preview] 
     |
     v
[Officer Edits & Clicks Save] 
     |
     v
[Execute Database Write]
```

---

## 7. Security Considerations
1.  **Exclusion of Frontend Keys:** Web builds exclude API keys. Backend configuration checks on boot that `process.env.GEMINI_API_KEY` is present, throwing an error otherwise.
2.  **No Dynamic Code Execution:** AI strings must not be executed dynamically on the server or the client (e.g. avoiding the use of `eval()` or dangerous React constructs like `dangerouslySetInnerHTML` unless explicitly sanitized).
3.  **Database Parameters Protection:** All queries inside SQLite must utilize parameterized queries or prepared statements via the sqlite driver to stop SQL injection vulnerabilities.

---

## 8. Error Handling & Data Validation
*   **Data Validation:** Incoming server requests validation uses schemas to ensure email validation, state validation (e.g. restricting task priority fields to `Low`, `Medium`, `High`), and data formatting correctness.
*   **JSON Enforcement on LLM:** Gemini queries use system prompts specifying: *"Return ONLY valid JSON matching this schema: `{schema}`. Do not include markdown wraps or conversational elements."*
*   **Backend Safe-Falls:** If the LLM generates an invalid formatting string, the API returns a structured HTTP 422 error, prompting the user: *"AI failed to structure the plan. Click retry or write manually."*
*   **Global Error Middleware:** All Express controllers use async-try-catch blocks routing failures to a central error handling middleware returning `HTTP 500 Internal Server Error` with consistent diagnostic JSON formats.

---

## 9. Environment Variables
A sample `.env` file structure must be located at `/server/.env`:

```env
# Server Network Parameters
PORT=5000
NODE_ENV=development

# Database Configuration
DATABASE_PATH=./config/circleops.sqlite

# API Access Credentials
GEMINI_API_KEY=AIzaSy...
```

---

## 10. Deployment Considerations
*   **Database Persistence:** SQLite saves to a local file. In containerized configurations (e.g. Docker, Heroku, Render), the folder storing the database file must be mounted to a persistent volume; otherwise, changes will wipe on redeployment.
*   **Static Asset Bundles:** In production, the client must be bundled (`npm run build`), and the resulting assets should be served directly via the Express server using `express.static()` to simplify deployment to a single server instance.

---

## 11. Testing Strategy
*   **Integration Tests:** API integrations must use script mocks targeting endpoints (e.g., using Supertest) to simulate routes under mock database connections.
*   **Gemini Service Mocking:** In offline testing states, the `/services/gemini.js` module must support a local simulation mode using mock JSON payloads to prevent high token utilization and rate limits during development.
