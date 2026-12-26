# Project memory

## Product intent & audience

- "AQVERO TECHNOLOGIES Internship Management System" — front-end-only web app; role-based login + shared portal shell + role dashboards (Admin, HR, Mentor, Intern); login redirects each role to its dashboard.
- Stack: HTML5/CSS3/Vanilla JS only; Chart.js, chartjs-plugin-datalabels, Lucide/AQIcons via CDN. No backend — all data in localStorage; sign-in simulated with demo accounts (credentials never stored in memory; use secure storage if real auth is added).
- Phase 3 complete: full responsive dashboards with exact HRMS graphs for HR, Mentor, Intern roles.

## Brand personality & voice

- Corporate yet friendly: welcoming to interns, professional for HR/Admin; role-aware copy and time-aware greetings.

## Visual design & UX direction

- Exact palette: Royal Blue system (#0b1e4b, #1e4bb8, #2a5fd9), Poppins font, crisp white rounded cards with shadows, clean pill badges. Match across every page; login page is theme source of truth.
- Chart color semantics: Good/Completed green (#12805c / #22C55E), Moderate/In Progress (#2a5fd9 / #06B6D4), Critical/Pending (#F97316 / #d92d20).
- Standard chart patterns (all role dashboards): grouped vertical bar chart ("KPI Metrics") with rounded bar tops (borderRadius: 6), bold % datalabels above each bar, 3-series bottom legend, 0–100% y-axis, timeframe dropdown in header; center-text donut ("Attendance Summary", cutout '70%', custom plugin for bold center % + status subtitle, timeframe dropdown).
- Bottom operations cards: "Things To Do" checklist with day pills + "+ New task" modal saving to storage; "Who's Away" list with count pill, initials avatars, "On Leave" badge.
- Responsiveness (mandatory): Mobile <768px, Tablet 768–1024px, Desktop >1024px. Sidebar becomes collapsible drawer with hamburger toggle in header + backdrop overlay on mobile/tablet; header wraps cleanly on mobile, single-row with wide search on desktop; KPI grids 4 → 2 → 1 cols; charts use maintainAspectRatio: false; data tables wrapped in .table-wrap { overflow-x: auto }.
- Animations respect `prefers-reduced-motion`.

## Decisions, constraints & rationale

- STRICT PRESERVATION rule: all existing files (login.html, auth.js, routing.js, storage.js, components/sidebar.js, components/header.js, admin/dashboard.html + admin/dashboard.js) kept 100% intact; login and Admin dashboard never modified.
- Login lives in index.html + style.css + script.js; auth/routing/storage created new alongside; user's spec filenames referenced login.html etc. but originals kept as theme source.
- Project uses a bundler; plain scripts converted to ES modules; shared components expose render functions.
- storage.js extended backward-compatibly for Phase 3 data (tasks, leave requests, attendance/clock-in records, task submissions) — older saved data auto-migrates with new sections.
- Mentor dashboard filters all data to the logged-in mentor's assigned interns; Intern dashboard is personal-scoped with live Clock In/Out recording real timestamps and worked hours.
- Leave Approve/Reject and task Review (Approve / Request Revision with feedback) update storage live and refresh KPIs immediately.
- "Sign in with other" on login = role-flip helper, not OAuth; wrong-role redirect from subpages uses correct relative paths.

## Open questions & assumptions

- Targets for "Forgot Password?" and "Contact HR" links are placeholders.
- Whether real backend auth, sessions, or SSO/OAuth are wanted later.
- Assistant cannot click through live pages; user should verify each role dashboard (charts, modals, drawer) on mobile and desktop — pending user confirmation.