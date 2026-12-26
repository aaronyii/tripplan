# Milestones (proposed order)
Each milestone: implement, test, report changes and blockers, deploy preview if configured/authorized, stop for user review. No next milestone until approved.
1. Foundation: Next.js TypeScript scaffold, theme/layout primitives, lint/typecheck/test/CI, env placeholders, Supabase local configuration and migration plan. Acceptance: local build and smoke test pass, no secrets, documented setup.
2. Auth/dashboard: Google and email/password, profiles, active/past/empty states, create trip. Acceptance: auth and atomic host creation; private data tests.
3. Membership/trip shell: host controls, unique expiring single-use invites/QR, preview, transfer/removal. Acceptance: authorization and concurrent redemption tests.
4. Places: manual entry, links, cards, filters, duplicate warning, voting/comments. Acceptance: shared edits and realtime, no paid API dependence.
5. Itinerary: date navigation, wishlist scheduling, drag/drop, statuses/comments, unscheduled, confirmed cascade deletion. Acceptance: atomic reorder/date edits and collaboration tests.
6. Details/lifecycle: destinations, cover, timezone, completion/reopen. Acceptance: completed read-only, date changes and host permissions.
7. MVP QA/deployment: responsive light/dark, security and E2E, preview and friends testing. Acceptance: approved core scope works without paid APIs.
8. Later flights: manual fallback and lookup if suitable free provider; cards 1–5 columns.
9. Later maps/routes/place search: no-cost access only; map views and transport comparison, unavailable costs, no automatic reorder. Native mobile separate future milestone.
Exact order and external search timing subject to user approval.
