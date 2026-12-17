# Project memory

## Product intent & audience

- Attendance tracking app ("AttendanceHub") built with Vite + React.
- Users sign in or register with name and date of birth; manage a roster of students (current: Thalapathi, Vignesh, Vishva, Theruvickram) identified by name + register number.
- Core flows: mark attendance per day per subject; view day-by-day / subject-wise detail per student; dashboard with summary stats.
- Students now have profile photos: uploaded per student, shown as avatars alongside names throughout the app.

## Brand personality & voice

- Friendly and approachable; playful, energetic interface tone (pop animations, spring effects) paired with productivity-focused features.

## Visual design & UX direction

- Palette: green as primary accent with green-to-blue gradients for branding text ("Hub" in "AttendanceHub").
- Decorative floating/drift "glow orb" background (green, blue, violet) on auth, dashboard, and detail screens.
- Motion patterns established:
  - Staggered entrance reveals for cards/sections; table rows cascade in.
  - Hover lift + glow + deeper shadow on cards/panels.
  - Progress bars animate from zero with shimmer sweep; labels highlight green on hover.
  - Buttons scale spring-like on hover/press; present/absent toggles pop when activated.
  - Header logo icon tilts/grows on hover; back link slides on hover.
- Avatar pattern (new):
  - Students without a photo show a colored initial circle (e.g. "T"), with a consistent per-student color drawn from green, blue, amber, rose, violet; ring highlights on hover.
  - Photo upload lives on the student detail page: hovering the large photo circle reveals a camera button; upload replaces existing photo, with a brief green check confirmation.
  - Avatars appear next to student names in the reports list and on the detail page.
- Student Reports list UX:
  - Instant client-side search by name or register number, with clear (X) button and friendly empty-state message.
  - Pill-style subject filter chips (All Subjects + each subject) with springy press effect; selected subject highlights its column and swaps the last column to show per-subject percentage labeled "… Only".

## Decisions, constraints & rationale

- Authentication is required (sign-in/registration with name + DOB); no credentials or secrets stored in memory.
- Search/filter implemented client-side for instant feedback; small current roster makes this sufficient.
- Student photos stored in a storage bucket with a photo URL column on the student record; re-uploading replaces the photo.
- Animation work verified via typecheck and clean build before completion; keep this verification habit.

## Open questions & assumptions

- Subject list appears fixed (OOP, DBMS, Java, Python, C++) — confirm whether subjects are hardcoded or user-configurable (affects filter chips too).
- Whether animations should respect `prefers-reduced-motion` accessibility settings (not yet addressed).
- Unknown whether the animated background should also appear on inner/less prominent views.
- Photo upload flow was not visually tested in the build environment — confirm it works in preview.