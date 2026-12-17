# Project memory

## Product intent & audience

- Student attendance tracking app for a class across 5 subjects: OOP, DBMS, Java, Python, C++.
- Core flow: sign in → pick a date → mark present/absent per student per subject → view analytics → open per-student detail page.
- Audience: teachers/admins managing class attendance; auth required.
- Supabase backend: students table, attendance table (one row per student per day, boolean column per subject, unique constraint prevents duplicate day records), profiles table for accounts.
- Real roster seeded: Thalapathi (S1001), Vignesh (S1002), Vishva (S1003), Theruvickram (S1004); earlier placeholder demo students removed.

## Brand personality & voice

- Practical, data-focused tool; friendly, efficient UI copy.
- Emphasis on at-a-glance clarity (cards, color-coded percentages, progress bars).

## Visual design & UX direction

- Dark, modern aesthetic; responsive (mobile and desktop).
- Auth gate: registration is the first screen — toggle between Sign In and Register; registration collects full name, date of birth, email, password.
- Dashboard summary cards: total students, days marked, overall attendance % — green (≥75%), amber (≥60%), red (<60%); per-subject progress bars.
- Marking UI: date picker, per-student rows with green check / red X toggles per subject; "All Present"/"All Absent" bulk shortcuts; instant saves.
- Reports table: per-subject + overall percentage per student, delete action, "Add Student"; eye icon opens student detail.
- Student detail page (second page after sign-in): name + register number header with overall %, subject-wise cards with color-coded progress bars and "X of Y days present", day-by-day table (one row per date, check/X per subject) with per-subject filter buttons; "Back to dashboard" link.
- Signed-in user's name top-right with sign-out link; compact sign-out button on mobile.
- Stack conventions from `.bolt/prompt` apply (Vite + React, Tailwind, lucide-react icons, `@/` alias, JSX).

## Decisions, constraints & rationale

- Attendance modeled as one row per student per day with per-subject columns — simpler queries, duplicate protection via unique constraint.
- Auth (email/password via Supabase): all attendance data locked to signed-in users, enforced at the database level (RLS), not just UI.
- No distinct roles yet — all signed-in staff share one roster and full edit rights; role-based restrictions (e.g., admin-only deletes) suggested as next step.
- User-provided roster registered verbatim, replacing demo students — roster is now source-of-truth seeded data.
- Possible UX quirk: after first registration user may land on sign-in and must sign in manually.

## Open questions & assumptions

- Single class/group assumed; multi-class/section support unaddressed.
- 75% threshold for color coding assumed, not user-confirmed.
- Retroactive edits allowed (any date pickable); restrictions unspecified.
- "RAG" in original request likely a typo; standard web app built — confirm if retrieval-augmented query features are actually wanted (natural-language "ask about attendance" floated as possible future feature).
- Role model (teacher vs. admin permissions) not yet defined.
- Day-by-day history is empty until multiple dates are marked; user needs to seed attendance data.