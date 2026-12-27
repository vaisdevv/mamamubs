ID 14 · Open record · v1 · Owner Duty manager · 27 December 2026 · Inputs 13, O52

# Operations runbook

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

At shift start check uptime, errors, cache hit rate, recent deployments, moderation age, consent withdrawals and backup age. Log times and assign unresolved matters. Confirm a second operator before a busy event.

On outage test health and a cached page independently. If cached reads work, pause affected writes and check pool, limits and provider status. On overload use the Vercel challenge and disable optional actions. On suspicious access use O53. Verify one synthetic read and approved test write, reconcile pending items and obtain approval to lift restrictions. Hand over symptoms, decisions and next check.

Covers D-12, Q-CAP-1–5.
