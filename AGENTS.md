# TripPlan agent instructions
Read docs/PRODUCT_REQUIREMENTS.md, DECISIONS.md, ARCHITECTURE.md, AUTHORIZATION.md, DATABASE_SCHEMA.md, COST_CONTROL.md, UI_UX_DESIGN.md, TESTING_STRATEGY.md and DEVELOPMENT_ROADMAP.md before coding. Latest approved decisions override mockups. Implement only one milestone at a time; stop for user review before continuing. Ask before significant undocumented product or architecture decisions. No paid services or billing activation without explicit approval. Never commit secrets, real personal data or invite tokens. Enforce authorization in database and server, not only UI. Run lint, typecheck and relevant tests; report failures and deployment blockers honestly. Do not deploy without configured credentials and user authorization. Maintain English light/dark responsive UI. No license file until user decides. Update documentation with approved changes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
