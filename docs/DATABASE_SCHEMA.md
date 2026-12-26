# Proposed logical schema (not executed SQL)
Use UUID primary keys, timestamptz for instants, date for itinerary days, FK constraints and indexes. Confirm before migrations.
| Table | Key fields / constraints |
|---|---|
| profiles | id references auth.users; display_name, avatar_path |
| trips | id, name, start_date, end_date, timezone, cover_path, status active/completed; check start <= end |
| trip_destinations | id, trip_id, label, country, provider_place_id nullable, primary flag; one primary per trip |
| trip_members | trip_id, user_id, role host/buddy; unique pair; partial unique host per trip; transaction ensures exactly one |
| trip_invitations | id, trip_id, token_hash unique, created_by, expires_at, revoked_at, redeemed_at, redeemed_by; no raw token stored |
| trip_places | id, trip_id, name, category, address, coordinates nullable, provider reference nullable, image reference, notes, added_by nullable, created_at |
| place_links | id, place_id, url, type |
| place_votes | place_id, user_id, preference; unique pair; enum interested/neutral/not_interested |
| place_comments | id, place_id, author_id nullable, body, created_at |
| itinerary_activities | id, trip_id, place_id, scheduled_date nullable, position, status tentative/confirmed; null date means unscheduled |
| activity_comments | id, activity_id, author_id nullable, body, created_at |
| member_flights (later) | trip_id, user_id, direction arrival/departure, flight_number, scheduled departure/arrival instants, airports, terminals, timezones, source; unique trip/user/direction |
Enforce same-trip place/activity references with composite FK or equivalent. Place deletion cascades linked activities/comments only after explicit confirmation; trip deletion cascades dependent records. Membership removal must not cascade retained contributions; remove flights transactionally. Preserve author attribution safely without exposing private profiles. Index trip membership, invite hash, trip/date/position, place category and comment parent. Reorder atomically with conflict detection; validate dates and status server-side. Date edits atomically unschedule affected activities. Invitation redemption atomic with expiry/revocation/single-use checks and removed-member rule. Decide how to retain removal state (proposed membership tombstone) before implementing. No user-facing audit log.
