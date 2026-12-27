ID R46 · Open record · v1 · Owner Engineering · 27 December 2026 · Inputs 11, 08

# Defect register

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

Record ID, observed behaviour, minimal synthetic reproduction, affected versions, expected invariant, impact, severity, owner, status, patch and retest. Do not put raw requests or secrets in this file. No initial certification. Treat blocked coverage in R47 as unknown.


D01 · Closed locally. Dark mode animated foreground independently of background during navigation. Axe caught contrast loss. Removed the colour transition and retained the dark-mode navigation regression in journeys.spec.ts.

D02 · Closed locally. Next regenerates next-env.d.ts with its own formatting. Scope Prettier to authored files. TypeScript continues to check generated declarations and app types. Clean checkout passed.


D03 · Initial optional activity test correctly failed with zero public totals after a valid poll response. Row-level protection hid individual responses from the visitor projection. A second migration updates counts after actual inserts and denies application counter writes. Retained the failing journey and added a SQL test for duplicate devices and private ballot rows. This is an informal topic poll only.


D03 retest · Passed in the final suite. The preview journey observed the updated count and the independent SQL regression verified duplicate and privacy behaviour.

Covers F-01–14, X-01–22, D-01–13.
