# Local migration plan

Milestone 1 creates no schema, buckets, users or remote resources. Review DATABASE_SCHEMA.md and AUTHORIZATION.md before approving any SQL. Keep local services on an isolated development machine.

1. After schema approval, create timestamped migrations with `npx supabase migration new <name>`. Start with profiles, trips, destinations and memberships. Require foreign keys, date checks, indexed membership lookups, a unique host constraint and atomic trip plus host creation.
2. In each migration enable RLS before exposing tables. Restrict grants, storage and realtime by active membership. Validate server input and derive identity from auth. Use transactional functions with explicit authorization, narrow execution grants and a fixed safe search path for privileged operations.
3. Agree on invitation expiry, identity binding, removal state and completed-trip membership rules before membership changes. Add places, votes, comments and same-trip itinerary constraints only in their approved milestones.
4. On a disposable local stack only, replay with `npx supabase db reset --local` (destroys local data). Test both clean installs and upgrades with synthetic fixtures. Check anonymous, unrelated, former member, buddy and host access across two trips, completed states, concurrency and rollback.
5. Generate types with `npx supabase gen types typescript --local` and review the diff alongside SQL and tests. Correct applied migrations with a forward migration. Review backup and recovery before any separately authorized remote rollout.
