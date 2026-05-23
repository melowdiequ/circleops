# CircleOps

CircleOps is the internal operations management system for **Wizards' Circle**, a student organization. The system is designed to streamline candidate recruitment pipelines, manage active member rosters, automate onboarding checklist generation, assign tasks within projects, and draft status reminders using Gemini AI capabilities under a strict human-in-the-loop review mechanism.

---

## Technical Stack
*   **Frontend**: React (Vite-powered SPA framework)
*   **Styling**: Tailwind CSS (sleek dark mode and geometric design accents)
*   **Backend**: Node.js + Express
*   **Database**: SQLite (local embedded relational file database)
*   **AI Integration**: Google Gemini API (accessed strictly server-side)

---

## Installation & Setup

### Prerequisites
*   Node.js (version 18 or higher recommended)
*   npm (version 9 or higher)

### Setup Steps
1.  **Clone the Repository** and navigate to the project directory.
2.  **Install All Dependencies** for the root, frontend, and backend packages:
    ```bash
    npm run install:all
    ```
3.  **Configure Environment Variables**:
    *   Navigate to the `server/` directory.
    *   Rename `.env.example` to `.env`.
    *   Populate `GEMINI_API_KEY` with your actual Google Gemini API credentials.
    ```env
    PORT=5000
    DATABASE_PATH=./config/circleops.sqlite
    GEMINI_API_KEY=your_gemini_api_key_here
    ```
4.  **Initialize and Seed Database**:
    *   Run the database initialization and seeding script from the root folder:
        ```bash
        npm run db:seed
        ```

---

## Running the Application

To run both the **React frontend** and **Express backend** servers concurrently in development mode, execute:

```bash
npm run dev
```

*   **Frontend Client**: [http://localhost:5173](http://localhost:5173)
*   **Backend Server**: [http://localhost:5000](http://localhost:5000)
    *   *Health Route*: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## Expected Project Structure
```text
wizards-circle/
├── AGENTS.md                 # Agent development guidelines
├── package.json              # Root script runner
├── client/                   # Frontend React + Vite SPA
│   ├── src/
│   │   ├── App.jsx           # Core layout landing page
│   │   └── index.css         # Tailwind & custom variables
│   └── tailwind.config.js    # Custom brand color settings
├── server/                   # Express backend API server
│   ├── server.js             # Main server logic
│   └── .env                  # Configuration variables
└── docs/                     # Product, design, and design blueprints
    ├── prd.md
    ├── sdd.md
    └── design.md
```
