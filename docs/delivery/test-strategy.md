ID 11 · Draft · v1 · Owner Engineering · 27 December 2026 · Inputs 02, Q23, E40

# Test strategy

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

Run deterministic Vitest units and state transitions, disposable SQL policy tests, production build and public bundle checks, Playwright journeys by season and role at 360 px with axe, then the isolated local safety and small k6 checks. Record command, version, SHA, scope, expected and actual counts in R47. Only synthetic data and isolated browser contexts.

Release adds actual Supabase claims, role revocation, failure injections in isolated infrastructure, restore and rollback, device and assistive tests, staging load and independent evidence review. No live attack or load traffic. Track fail, blocked and unrun separately. Each regression requires a reproducer and repeat run.

Covers F-01–14, X-01–22, D-01–13.
