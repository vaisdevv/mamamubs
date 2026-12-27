ID 12 · Draft · v1 · Owner Engineering · 27 December 2026 · Inputs 05, 11

# Engineering standards and definition of done

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

Keep routes thin. Isolate shared contracts, browser views, server capabilities and tests. Strict TypeScript, exact dependencies, frozen pnpm lock, formatter and lint are mandatory. Use small concern branches with issue ID and tests. Review migrations and rights changes independently.

Done means 02 cases, permission denials, empty, offline and error paths, responsive and accessibility checks, redaction, CI, real device evidence, rollback instructions, updated traceability and peer approval. Block merging for missing proof. Never lower an assertion to unblock delivery.

Covers F-01–14, X-01–22, D-01–13.
