# CircleOps Agent Guidelines & Developer Context

Welcome, Agent! This document defines the development context, architectural rules, coding guidelines, and directory structures for **CircleOps**, the internal operations system for **Wizards' Circle**.

---

## 1. Project Context

### The Organization
*   **Name:** Wizards' Circle
*   **Type:** Student Organization
*   **Branding Rule:** **DO NOT** use the abbreviation "NU" in any branding, names, labels, or UI text. The organization is strictly referred to as "Wizards' Circle".

### The System
*   **Name:** CircleOps
*   **Purpose:** An internal operations dashboard and workflow management system. It helps student officers manage recruitment, member onboarding, projects, tasks, and leverage AI-assisted workflows using the Gemini API.

---

## 2. Tech Stack

CircleOps is built using a standard modern web stack:

*   **Frontend Framework:** React (bootstrapped with Vite)
*   **Styling:** Tailwind CSS (utility-first styling with custom theme modifications)
*   **Backend Runtime:** Node.js with Express
*   **Database:** SQLite (lightweight, file-based relational database)
*   **AI Integration:** Gemini API (accessed **strictly** through the backend server)

---

## 3. Critical Development & Security Rules

### Security & API Keys
1.  **Backend-Only API Access:** Under no circumstances should the `GEMINI_API_KEY` or any direct Gemini API calls be exposed, imported, or initiated from the frontend React codebase.
2.  **Proxy Requests:** The frontend must call local Express API endpoints, which will then interact with the Gemini API using environment variables securely stored on the server (`.env`).

### Responsible AI & Human-in-the-Loop
1.  **No Automatic Execution:** The AI is an assistant, not a decision-maker. It must never automatically save suggestions, create tasks, send messages, or transition applicants (e.g., automated accept/reject).
2.  **Officer Review Requirement:** Every AI-generated output (summaries, onboarding plans, task lists, messages) must be displayed in an editable preview component. Officers must review, edit, and click an explicit "Approve and Save" (or similar) action before any data is written to the SQLite database or sent to external users.
3.  **Data Minimization:** Only transmit the minimal necessary data to the Gemini API. Do not send sensitive personal data beyond what is required to perform the operations.

### UI/UX & Aesthetics
1.  **Style Tone:** The design must be professional, modern, clean, and **subtly magical**. Think premium dark mode, glassmorphism, clean layouts, smooth micro-interactions, subtle glows, star/orbit vectors, and elegant gradients.
2.  **Strict Aesthetic Prohibitions:** Do not use cartoonish wizard hats, wands, castles, fantasy characters, mascots, or childish medieval fantasy fonts. The system is a tool for professional student leaders.
3.  **Component Design:** Write clean, reusable UI components. Avoid ad-hoc inline styles. Use Tailwind configurations for standard sizing, spacing, and colors.

---

## 4. Expected Folder Structure

The project follows a standard monorepo-like or split structure separating the frontend (`client`) and backend (`server`):

```text
wizards-circle/
├── AGENTS.md                 # This file
├── package.json              # Root script execution (concurrently frontend + backend)
├── client/                   # Frontend React + Vite app
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx
│   │   ├── index.css         # Tailwind directives & custom CSS tokens
│   │   ├── components/       # Reusable components (UI, Layouts, AI Previews)
│   │   ├── pages/            # Page components (Dashboard, Applicants, etc.)
│   │   ├── hooks/            # Custom React hooks (auth, API fetching)
│   │   └── utils/            # Helper functions, formatting tools
├── server/                   # Backend Express + SQLite app
│   ├── package.json
│   ├── server.js             # Main server entry point
│   ├── .env.example          # Template for environment variables (GEMINI_API_KEY, PORT)
│   ├── config/               # Database config, SQLite initializers
│   │   └── database.js
│   ├── controllers/          # Request handlers
│   ├── routes/               # Express API endpoints
│   ├── services/             # Third-party integrations (Gemini API service)
│   └── models/               # Database schema helpers/queries
└── docs/                     # System and project documentation
    ├── prd.md                # Product Requirements Document
    ├── sdd.md                # System Design Document
    └── design.md             # UI/UX & Branding Design System
```

---

## 5. Testing Expectations

All agents modifying the codebase should ensure that checks are performed:

1.  **Frontend Linting & Build:** Run `npm run lint` and `npm run build` in the `client/` folder to check for compilation or code style warnings.
2.  **API Schema Validation:** Ensure all backend API routes validate incoming request bodies (using Joi, Zod, or simple middleware helpers) and return descriptive `400 Bad Request` messages for failures.
3.  **Database Seeding Verification:** Ensure db initialization scripts are robust, allowing seed data to be inserted cleanly without duplicating primary key fields or creating orphan relationships.
4.  **Error States:** Always test edge cases for the Gemini integration, such as rate limiting (HTTP 429), timeouts, or empty responses, and verify the frontend displays helpful error alerts instead of crashing.
