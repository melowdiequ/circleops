# UI/UX & Branding Design Document: CircleOps

## 1. Brand Identity & Visual Theme
The visual identity of **CircleOps** bridges the gap between clean, professional enterprise software and the "subtly magical" identity of the **Wizards' Circle** organization. 

### Visual Tone
*   **Professional First:** The system must look like a high-performance productivity tool (similar to linear.app or vercel.com).
*   **Subtle Magic:** Evoked through soft radial background glows, sleek gradients, modern glassmorphism, thin borders, star sparkles (minimalist SVG icons), and orbital circular structures.
*   **Strict Prohibitions:** Do not include wizard hats, cartoon wands, medieval castles, mascots, or fantasy gothic fonts. The branding should be sleek and high-tech, not childish.

---

## 2. Logo Direction
*   **Concept:** A minimalist geometric logo composed of concentric circles with a small orbit node or single star shape placed on the outer ring.
*   **Aesthetics:** Thin line weights. Use an SVG-rendered logo that adapts color to dark and light modes.
*   **Typography:** Set the logo next to the app name **CircleOps** in a bold, geometric sans-serif typeface (e.g., Outfit) with generous letter-spacing.

---

## 3. Color Palette
The color system is optimized for a premium dark mode as the primary interface, with a clean light mode alternative.

### Dark Mode (Primary)
*   **Background (Canvas):** Dark Slate-Blue/Indigo (`#0B0D19` / HSL: `233, 38%, 7%`)
*   **Card/Surface Background:** Semi-transparent Midnight Slate (`#12162C` / HSL: `231, 41%, 12%`) with a subtle border (`#222744`)
*   **Accent Color (Orbits & Glows):** Electric Violet (`#7C3AED` / HSL: `263, 90%, 62%`) transitioning to Aurora Teal (`#06B6D4` / HSL: `189, 94%, 43%`)
*   **Text Primary:** Off-White/Silver (`#F3F4F6` / HSL: `220, 14%, 96%`)
*   **Text Secondary:** Muted Lavender-Grey (`#9CA3AF` / HSL: `218, 11%, 65%`)

### Light Mode (Supportive)
*   **Background (Canvas):** Light Porcelain-Grey (`#F9FAFB`)
*   **Card/Surface Background:** Pure White (`#FFFFFF`) with a delicate drop-shadow and border (`#E5E7EB`)
*   **Accent Color:** Deep Indigo (`#4F46E5`) to Cool Turquoise (`#0D9488`)
*   **Text Primary:** Charcoal Slate (`#111827`)
*   **Text Secondary:** Muted Grey (`#4B5563`)

### Status Colors
*   **Applied / Planning:** Ice Blue (`#3B82F6`)
*   **Screening / Active:** Amber Gold (`#F59E0B`)
*   **Interview / On Hold:** Cool Purple (`#8B5CF6`)
*   **Accepted / Completed:** Emerald Green (`#10B981`)
*   **Rejected:** Crimson Red (`#EF4444`)

---

## 4. Typography Guidance
To ensure clean readability, CircleOps uses modern Google Fonts:

*   **Primary Headings & Titles:** **Outfit** (Sans-serif)
    *   *Usage:* Dashboard headers, page names, metrics, and cards. Gives a clean, futuristic, and friendly geometric shape.
*   **Body Text & UI Labels:** **Inter** (Sans-serif)
    *   *Usage:* Data tables, checklists, forms, buttons, and system messages. Highly legible at small sizes.
*   **Code & Metadata Blocks:** **JetBrains Mono** (Monospace)
    *   *Usage:* Date timestamps, user roles, SQLite IDs, and raw data dumps.

---

## 5. Layout Principles & Grid System
*   **Grid:** 12-column grid layout for desktop pages; single-column stacks for mobile devices.
*   **Spacing Scale:** Strictly follow an 8px spacing grid (e.g., `8px`, `16px`, `24px`, `32px`, `48px`) to ensure clean grid alignment.
*   **Card Design:** Glassmorphic layout. Card elements should feature:
    *   `backdrop-filter: blur(12px)`
    *   Solid `1px` translucent border (`rgba(255, 255, 255, 0.08)` for dark mode)
    *   Slight border-radius (`12px` or `0.75rem`)
    *   Subtle hover state: Elevate slightly using a soft box-shadow and transition the border color to match the accent gradient.

---

## 6. Navigation Structure
A consistent lateral navigation bar on desktop, transitioning to a bottom bar on mobile:

*   **Header Logo Area:** Circular logo + "CircleOps" text.
*   **Navigation Links (Sidebar / Bottom Tab):**
    1.  **Dashboard:** High-level overview.
    2.  **Applicants:** Candidate directory and pipeline statuses.
    3.  **Members:** Active officer/member roster.
    4.  **Projects:** Multi-tier project planner.
    5.  **Tasks:** Combined task board.
    6.  **Wizard Assistant:** Contextual chat sandbox.
*   **User Action Footer:** Logged-in profile badge (Avatar, Name, Committee) and Logout trigger.

---

## 7. Page-by-Page UI Notes

### 1. Dashboard Page
*   **Top Banner:** Dynamic welcome text (e.g., "Welcome back, Beatrix. Let's make some magic happen.") with a soft radial background glow.
*   **Metrics Row:** Three card components displaying total active applicants, active project completion rate, and count of overdue tasks.
*   **Activity Spline Chart:** Simple trend lines tracking applicants processing vs. project progress over weeks.

### 2. Applicants Index Page
*   **Filter Bar:** Search input, status select dropdown, and date range filters.
*   **Pipeline Grid View:** A Kanban board layout columns representing statuses (`Applied` $\rightarrow$ `Screening` $\rightarrow$ `Interview` $\rightarrow$ `Accepted`/`Rejected`) allowing users to drag-and-drop or select statuses to transition candidates.

### 3. Applicant Detail Page
*   **Split Panels:**
    *   *Left Panel:* Personal information, contact methods, and responses to the application questionnaire.
    *   *Right Panel:* Interview feedback logs, score fields, and the **AI Summarizer** output panel.
*   **Primary CTA:** If the status is `Accepted`, show a large "Convert to Member" button that triggers the onboarding configuration modal.

### 4. Members Index Page
*   **Visual Index:** Grid of member profiles showing avatar, name, committee tag, and active task count.
*   **Quick Add:** Action button to manually trigger member onboarding without prior applicant status mapping.

### 5. Member Detail Page
*   **Header:** Focus indicator showing name, role (e.g., "Web Committee Chair"), and onboarding progression bar.
*   **Checklist Hub:** Lists onboarding checklist tasks. Features the "Generate Onboarding Tasks" button using Gemini.

### 6. Projects Index Page
*   **Project Cards:** Displays project title, status tag, assigned leader avatar, and task progress bar (e.g., "12 / 15 tasks completed").
*   **Action Drawer:** Quick creation panel for new projects.

### 7. Project Detail Page
*   **Stats Dashboard:** Tracks dates, status transitions, and description summaries.
*   **Member Allocation Panel:** Manage who is assigned to this project.
*   **Project Task Breakdown Panel:** Includes the primary CTA "AI Task Generator" where Gemini parses project briefs and suggests project subtasks.

### 8. Tasks Page
*   **Task Board View:** Standard Kanban columns (`To Do`, `In Progress`, `Done`).
*   **Priority Tags:** Visual priority indicators (`Low` = Grey/Blue, `Medium` = Yellow, `High` = Orange/Red).
*   **Reminder CTA:** Clicking on an overdue task opens a modal with a "Draft AI Reminder" trigger, generating copyable text templates.

### 9. Wizard Assistant Page
*   **Chat Container:** Infinite-scroll messaging UI showing standard conversational history between the user and the Gemini AI agent.
*   **Magic Prompt Drawer:** Fixed quick-action chips at the bottom of the input container (e.g., *"Draft Member Welcome Memo"*, *"Create Project Skeleton"*).

---

## 8. AI Output Design (The "Human-in-the-Loop" Preview Container)
Every AI generation must be loaded into a dedicated, standard container block before saving:

```
+--------------------------------------------------------------+
| Sparkle Icon | AI Suggestion Proposed                        |
|                                                              |
| [!] This list is generated by AI. Please review and modify   |
|     below before saving to the database.                     |
+--------------------------------------------------------------+
| [ ] [ Editable Text Input (e.g. Task 1) ]             (X)    |
| [ ] [ Editable Text Input (e.g. Task 2) ]             (X)    |
| + Add Item                                                   |
+--------------------------------------------------------------+
| [ Cancel / Discard ]                     [ Approve and Save ]|
+--------------------------------------------------------------+
```

*   **Visual Border:** Thick gradient border (Electric Violet to Aurora Teal) to signal active AI output.
*   **Editability:** Every list item returned by the LLM must render in an input text field, permitting the officer to add items, delete rows, or change textual instructions.
*   **Banner warning:** Emphasize that the user is reviewing machine-generated context that needs human verification.

---

## 9. Empty, Loading, and Error States

### Loading State
*   Use skeleton loading states instead of spinner loaders. Cards should display pulsing gradient boxes matching their shapes to indicate content load.

### Empty State
*   Show placeholder illustration icons (e.g., dotted outer circular rings or orbital rings with no planet nodes).
*   Add a helper heading (e.g., "No projects assigned yet") paired with a direct action button to trigger creation.

### Error State
*   Red warning badges containing actionable details.
*   *Example:* "We couldn't reach the Gemini service right now. Please check your internet connection or click **Retry**."

---

## 10. Accessibility (A11y)
*   **Contrast Ratios:** Ensure all typography contrasts satisfy WCAG AA standards (minimum contrast ratio of 4.5:1 for body text).
*   **Focus Ring:** All buttons, form elements, and tabs must showcase a thick ring glow (`outline-none ring-2 ring-violet-500`) when navigated via keyboard.
*   **Screen Reader Labels:** Form elements must include explicit labels or `aria-label` tags for assistive technology compatibility.

---

## 11. Responsive Design
*   **Grid Collapse:** Multi-column grids must fold into single-column layouts when viewed on screens less than 768px wide.
*   **Touch Targets:** Target components (buttons, status circles, filters) must measure a minimum height and width of `44px` on mobile layouts.
*   **Overflow Scroller:** Horizontal navigation tables (like metric timelines) must scroll horizontally inside container divs rather than clipping the screen limits.
