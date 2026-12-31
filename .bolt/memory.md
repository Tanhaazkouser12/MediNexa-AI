# Project memory

## Product intent & audience

- MediNexa AI: healthcare platform with three strictly role-isolated experiences — Admin, Doctor, Patient — served at `/admin`, `/doctor`, `/patient`.
- Admin: hospital overview/stats, patient/doctor/bed management, appointments, reports, billing, notifications.
- Doctor: "Physician Workspace" — overview + patient roster, patient detail with AI diagnostics, e-prescriptions, schedules, AI clinical reports, critical-patient alert in top bar.
- Patient: "Patient Care Portal" — profile/health overview, appointments, health records, prescriptions, daily vitals, AI health assistant chat.

## Brand personality & voice

- Professional, clinical, trustworthy; patient side is warmer and friendlier, admin side more authoritative/console-like.

## Visual design & UX direction

- Distinct visual identity per role (explicit user requirement, implemented):
  - Admin: dark slate + amber, "Administration Console" layout with dedicated sidebar.
  - Doctor: teal gradient, dedicated sidebar layout.
  - Patient: light warm background, top navigation, mobile bottom app bar (Home, Records, Vitals, Assistant); AI assistant opens as chat.
- All three dashboards responsive; patient layout intentionally simplest.
- Role isolation enforced at layout/routing level (URL guard blocks patients on `/admin`/`/doctor`), not just via menu hiding.

## Decisions, constraints & rationale

- Stack: React 19 + Vite + Tailwind CSS + Supabase auth; AppContext drives role-based routing and demo-mode sign-ins. Must be preserved.
- Evolved from a single shared Header/Sidebar into three dedicated role layouts (AdminLayout reused and wired into App; DoctorLayout and PatientLayout created new).
- Superseded/removed shared components are backed up in `backup/src-before-role-dashboards/`; backups required before modifying files.
- Dashboard data currently uses existing mock data in demo mode; designed to switch to live Supabase data automatically with real accounts. Do not present mock data as live.
- Forbidden: modifying DB schemas, RLS policies, Supabase tables, backend, env secrets; no ML training/dataset inspection.
- Production build verified passing with zero lint warnings.
- Priority: dashboard UIs first; keep architecture compatible with full Supabase backend integration later.

## Open questions & assumptions

- Assumed demo/mock data suffices until backend integration; real data model for vitals, clinical notes, and AI assistant chat not yet defined.
- AI assistant is currently a UI interface; backend wiring deferred.
- Auth/role assignment mechanics for production (how users get Admin/Doctor/Patient roles) not yet addressed.