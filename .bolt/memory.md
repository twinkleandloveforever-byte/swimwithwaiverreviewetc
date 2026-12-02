# Project memory

## Product intent & audience

- Web app with user accounts; authentication is phone-number-only via SMS OTP.
- New phone numbers auto-create accounts — no separate sign-up step.

## Brand personality & voice

- Friendly, plain-language error and guidance messages.
- Helpful, user-first tone (e.g., "texting sign-in isn't available right now").

## Visual design & UX direction

- Auth modal (AuthModal component): phone entry → 6-digit code entry, single flow.
- Nav bar shows formatted phone number when signed in (replaces email display).
- Loading states on send/verify actions; clear inline error messages for wrong/expired codes.
- Resend-code button has a 30-second cooldown to prevent double-texting.
- US/Canada (+1) numbers auto-normalized (user can enter with or without `+1`).
- Icons from `lucide-react`.

## Decisions, constraints & rationale

- Auth provider: Supabase Phone OTP only — `signInWithOtp({ phone })` and `verifyOtp({ phone, token, type: 'sms' })`.
- All email fields, tabs/toggles, email OTP, and password sign-up/reset flows removed from UI.
- Phone numbers formatted to E.164 before sending to Supabase.
- Session handled via `supabase.auth.getSession()` and `onAuthStateChange`.
- Code is plain JavaScript/JSX (`.js`/`.jsx`) — no TypeScript syntax.
- No UI/theme/icon packages beyond what the template provides (JSX + Tailwind + Lucide React).
- Rationale: simplify auth to a single low-friction channel; reduce credential management burden.

## Open questions & assumptions

- SMS delivery requires Supabase Phone provider enabled and an SMS provider (e.g., Twilio) configured with credit — assumed not yet verified by the app.
- International numbers beyond US/Canada: current auto-formatting logic targets +1; behavior for other country codes is unconfirmed.
- Whether existing email-based accounts need migration or cleanup is not addressed.