# TripPlan

Milestone 2 adds confirmed accounts, private profiles and a trip dashboard. See [authentication and test setup](docs/AUTH_SETUP.md). Read AGENTS.md before contributing. No general reuse license has been granted.

## Local setup

Use this folder as the repository root. Tested with Node 22.22.2 and npm 10.9.7. Use npm.cmd and npx.cmd in Windows PowerShell if script execution is restricted.

```sh
npm ci
npx playwright install chromium --only-shell
npm run dev
```

Open http://localhost:3000 in a modern browser supporting CSS light-dark(). Without configuration, the sign-in screen runs in preview mode with submission disabled. The system theme is the default. Light and dark overrides last until reload. The layout stacks at 48rem. Fonts and illustration are local.

## Verification

Run `npm run check` for lint, route type generation, strict typecheck, production build and Playwright. For individual steps use `npm run lint`, `npm run typecheck`, `npm run build` and then `npm test`. Allow loopback on 127.0.0.1 port 3191. Linux hosts may need `npx playwright install --with-deps chromium --only-shell`. The GitHub workflow runs on public repositories only to avoid private runner charges.

Playwright checks the production page at 320, 768 and 1440 pixels, keyboard focus, themes, overflow, page errors and external requests. Stop the dev server before reinstalling dependencies or running the production build. On Windows, an active dev server can lock the Next.js compiler. ESLint 10 works with the pinned Next configuration. Some plugins still declare peer support only through ESLint 9, so use standard npm resolution and expect peer warnings.

## Optional local Supabase

The web preview requires neither Docker nor the Supabase CLI. The public GitHub Actions workflow uses a disposable Linux runner to start Supabase and verify PostgreSQL readiness without cloud credentials. For local backend work use a permitted Docker-compatible runtime and the pinned CLI. Run `npx supabase start` on an isolated development machine and `npx supabase stop` when done. Windows Application Control blocked the unsigned CLI on the original development computer. Keep Windows protections enabled. Use the CI check or an approved development environment until a trusted CLI build is available. See [migration plan](docs/MIGRATION_PLAN.md). Only use the dashboard migration on a disposable stack.

Leave credentials out of .env.example. Future local values belong in ignored .env.local. Only the Supabase URL and publishable key are intended for client use in the planned backend setup. Never expose privileged keys. Leave all integrations disabled. Do not link a remote project, activate billing or deploy without approval and verification of free limits.
