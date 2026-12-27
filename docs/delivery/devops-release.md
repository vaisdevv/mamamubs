ID 13 · Draft · v1 · Owner Engineering · 27 December 2026 · Inputs 12, O36

# DevOps, environments and release plan

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

Use separate projects, secrets, databases and cache namespaces for development, review and production. Preview requires a server gate, sample warning and no indexing. Production rejects fixtures. Build from a reviewed commit after CI and R50. Developer applies migrations additively, checks grants, provisions secrets, deploys, then runs SETUP smoke. Record release ID and previous immutable deployment.

Rollback on access failure, content leak, loss of accepted submissions or threshold breach. Pause writes, restore the previous compatible deployment, verify health, session denial and content, reconcile queued actions and document impact. Use forward repairs for schema. Never assume deployment rollback restores data.

Covers Q-CAP-1–5, D-12.
