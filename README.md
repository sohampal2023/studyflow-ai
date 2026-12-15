# StudyFlow Corporate Academic Planner

A multi-tab, corporate-style academic dashboard with overview, AI study planner, subjects/goals, tasks/calendar, Google Drive notes library, performance analytics, and an admin console.

## Admin-first / AI fallback workflow
- Admin approval takes priority when recorded.
- If the admin does not review by the configured deadline, the AI fallback scheduler should generate or revise the plan and reallocate missed sessions.
- This front-end prototype demonstrates the workflow with local demo state. Admin review is simulated, not a secure production role.

## Current prototype capabilities
- Add subjects and weekly study goals
- Add and complete study tasks
- Flag missed sessions and reallocate them using a rule-based fallback scheduler
- Add Google Drive PDF/document links
- Performance tracking and a responsive desktop/mobile layout
- Local demo data persistence in browser localStorage

## Important production notes
The current build includes a Firebase-ready architecture from the previous version, but this redesigned demo UI uses local browser state for the workflow demo. To deploy with real Firebase users and shared data, connect Firebase Authentication and Realtime Database calls in `app.js`, then apply user-scoped database rules. Create a verified admin role in Firebase custom claims or a server-controlled role record. Never let a public client set its own admin flag.

This planner is rule-based, not a live generative AI model. For true Gemini/AI planning, call a protected Cloud Function or backend endpoint. Do not place Gemini or Google service-account secrets in GitHub Pages/client JavaScript.

For Google Drive PDFs: upload the files to Drive manually and paste share links. Direct upload requires Google OAuth and Drive API integration.

## Deploy on GitHub Pages
1. Extract the ZIP.
2. Upload `index.html`, `style.css`, `app.js`, and `README.md` to your GitHub repository root.
3. Commit to the default branch.
4. Open repository Settings → Pages and publish from the default branch/root.
5. Open the published Pages URL.

## Demo
Open `index.html` locally in a modern browser. Demo changes are stored in localStorage in that browser.
