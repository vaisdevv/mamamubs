ID O36 · Draft · v1 · Owner Engineering · 27 December 2026 · Inputs Q23, L12

# Backup and disaster recovery plan

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

Operator verifies point-in-time recovery meets Q23, takes encrypted off-provider backups with restricted keys and checks age daily. Include protected media separately. Before release and monthly, restore a selected UTC instant into an isolated account. Disable delivery and remove real contacts from test views.

Compare table counts, sample digests, audit continuity, RLS denials, active flags and withdrawal ledger. Reapply deletions. Rebuild projections and rotate restored credentials before traffic. During a real incident freeze writes, capture last acknowledged key, reconcile differences, obtain manager approval and switch only after smoke. Log backup time, restored time, loss interval, recovery duration, evidence, exceptions and sign-off.

Covers D-12, Q-CAP-1.
