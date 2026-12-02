# Project memory

## Product intent & audience

- Production-grade web app; quality bar is "beautiful, not cookie cutter."
- Backend powered by Supabase (database + auth).
- Auth flow includes phone sign-in (SMS OTP).
- App may store "review"-related data in Supabase (mentioned as potentially lost on project switch).

## Brand personality & voice

- Not yet established from interaction; rely on `.bolt/prompt` for global design directives.

## Visual design & UX direction

- Stack: Vite + React.
- UI conventions per `.bolt/prompt` (Tailwind, Lucide React, JSX, hooks) — do not add other UI/icon packages unless requested.
- No specific aesthetic direction inferred yet beyond production-quality expectation.

## Decisions, constraints & rationale

- Supabase project switched to URL `https://uipgusxqzaienjqiesek.supabase.co` with publishable key `sb_publishable_4sM7fD_GTNTOr6duW9ZDLQ_3gM8MCL8`. <-wrong, switched back to old one
- Old Supabase project data does not carry over to the new project.
- Phone auth requires SMS delivery configured in Supabase dashboard (Auth > Providers > Phone, via Twilio); not yet confirmed as set up.
- Build verified clean after Supabase config update.

## Open questions & assumptions

- Is SMS/Twilio configured for phone auth in the current Supabase project?
- What tables/schema exist in the new Supabase project (old data not migrated)?
- Is "review data" a core feature or incidental?
- Full product scope and feature set not yet defined.