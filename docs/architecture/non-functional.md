ID Q23 · Draft · v1 · Owner Engineering · 27 December 2026 · Inputs 01, 10

# Non-functional requirements

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

Home must stay under 250 KB compressed including initial resources, with JS under 120 KB. Require LCP under 2.5 seconds on slow 4G, INP under 200 ms and CLS under 0.1. Measure cold and warm loads separately. Use U21 for accessibility.

Require 99.9% availability during campaign, no planned outage in the last 72 hours, recovery within one hour, loss window at most one hour or 15 minutes on polling day. Check provider recovery granularity and perform O36. Use 10 for throughput thresholds.

Covers Q-CAP-1–5, X-20.
