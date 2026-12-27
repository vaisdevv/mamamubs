ID R44 · Open record · v1 · Owner Engineering · 27 December 2026 · Inputs 06, O36

# Database migration log

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

Follow lexicographic order in supabase/migrations. For each environment record filename, checksum, target project alias, preflight backup time, locks, grant diff, test evidence, actor, UTC start and finish, recovery action. No hosted migration recorded. Use a forward migration after any real write.


20261227035750_campaign.sql · Fresh local PGlite exercised in tests/unit/security.test.ts. Contains 34 RLS tables. No hosted application or rollback recorded.

Covers D-12.
