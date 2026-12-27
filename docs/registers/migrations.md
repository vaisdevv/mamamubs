ID R44 · Open record · v1 · Owner Engineering · 27 December 2026 · Inputs 06, O36

# Database migration log

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

Follow lexicographic order in supabase/migrations. For each environment record filename, checksum, target project alias, preflight backup time, locks, grant diff, test evidence, actor, UTC start and finish, recovery action. No hosted migration recorded. Use a forward migration after any real write.


20261227035750_campaign.sql · Fresh local PGlite exercised in tests/unit/security.test.ts. Contains 34 RLS tables. No hosted application or rollback recorded.


20261227044957_community.sql · Apply after poll tally. Adds alias and a canonical reference to the existing moderation table. Adds the private room_profile table with separate owner proof, 30-day visibility and restricted staff read. New total is 35 RLS tables. No hosted application recorded.

20261227042914_poll_tally.sql · Incremental aggregate for informal poll choices. Applies after the campaign migration. A private trigger updates counts only on actual inserts. Read grants cover current totals and ID, not the full poll row. Duplicate device response, visibility and direct update denial covered in Vitest. The built-in test poll exists in disposable mode only.


Repository SHA-256 checksums on 27 December 2026, using LF line endings

|Migration|Digest|
|---|---|
|20261227035750_campaign.sql|453695fde837b8e3232ab610fbc80ebc9ac418074e9e9a32278ddb0a6d365509|
|20261227042914_poll_tally.sql|071a91ae9455d8f3e2aeb6ff0e18fb74a65b3f9d7a4db07e460b4372d4f4c498|
|20261227044957_community.sql|e42ddf80a442e295d51f9fe8a16b003ea0a05a57c39d33a8091b1ee5b2c3761b|

Covers D-12.
