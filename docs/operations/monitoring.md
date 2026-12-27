ID O52 · Open record · v1 · Owner Duty manager · 27 December 2026 · Inputs Q23, 14

# Monitoring and alerting guide

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

Proposed routing. External health every minute, page operator after two misses. Alert on error rate at or above 0.1% for five minutes, read p95 300 ms or write p95 800 ms for five minutes, cache hit below 90%, pool above 80%, stalled heartbeat twice, failed-login spike or backup older than the recovery objective.

Operator follows 14. Manager handles moderation age above L15 and sudden complaint clusters. Controller handles disclosure. Test routing with a harmless synthetic alert before launch and weekly. Record receipt time, acknowledgement, escalation after five minutes and resolution. No message bodies or contacts in alerts.

Covers D-05, D-13, Q-CAP-4–5.
