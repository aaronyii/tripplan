# Authentication and dashboard

## Local preview

With no configuration, the sign-in and registration screens render with disabled submissions. No fake accounts or trips are created. The dashboard redirects signed-out visitors. Use only synthetic data during development.

## Disposable backend

Use a machine that permits the pinned CLI and a Docker-compatible engine. On the original Windows computer use GitHub Actions for the backend checks and leave Application Control enabled.

1. Run `npx supabase start` on a fresh isolated stack. The migration creates four tables, a profile trigger, row-level policies and the authenticated create_trip function. For an existing disposable stack review pending migrations before `npx supabase migration up --local`.
2. Copy .env.example to the ignored .env.local. Set NEXT_PUBLIC_SUPABASE_URL to http://127.0.0.1:54321 and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to the local publishable key from `npx supabase status`. Set SITE_URL to http://localhost:3000 without a trailing slash. Never copy a service or secret key. Leave Google disabled.
3. Run `npm run dev` and open exactly the configured site origin. Register with a synthetic email and an eight-character or longer password. Open the confirmation link from the local test inbox at http://127.0.0.1:54324 in the same browser. The server exchanges the authorization code using the browser's PKCE verifier. After confirmation, sign in manually if the session exchange failed.
4. Verify an empty dashboard, edit the private display name, create trips on either side of today's date, sign out and try a second account. Past includes completed trips and trips past their last calendar day in the stored timezone. New trips use UTC until timezone controls arrive. Past does not imply completion. Trip editing and membership controls are separate milestones.
5. Stop the stack with `npx supabase stop`. Do not use remote database commands.

## Automated verification

Run `npm run check` with no backend configuration for the preview suite. The separate public CI job starts a fresh stack, applies migrations, runs supabase/tests/dashboard.sql with rollback, generates database types and checks for create_trip. It runs Playwright against the disposable inbox on port 54324 and the app on port 3191. It intercepts the Google authorization redirect without contacting Google. No cloud account, persistent credentials or paid services are used.

## Live providers deferred

Only after separate authorization and a free-tier review, configure an exact site origin, allowlist its /auth/callback URL in Supabase and require email verification. The default hosted mail service restricts delivery to project team members. Verify a zero-cost SMTP option before external registration.

For Google, configure a web OAuth client using the callback URI from Supabase. Keep its secret in the provider settings, outside the repository. Enable Google in Supabase, set GOOGLE_AUTH_ENABLED=true and restart the app. On an authorized test account check successful consent, cancellation, profile creation, sign-out and return sign-in. Never paste live authorization URLs or credentials into logs or issues.

See [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/nextjs), [Google](https://supabase.com/docs/guides/auth/social-login/auth-google) and [SMTP restrictions](https://supabase.com/docs/guides/auth/auth-smtp).
