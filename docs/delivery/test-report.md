ID R47 · Open record · v1 · Owner Engineering · 27 December 2026 · Inputs 11, 10, 08

# Security, accessibility and load test reports

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

## Local evidence · fa2f962

**Public release on hold.** Clean local checkout from a Git bundle, no remote, filtered process environment. Windows, Node 24.13.0, pnpm 12.31.0, Next 16.5.3, disposable PGlite PostgreSQL, one Chromium worker. All application requests stayed on loopback. Package and advisory lookups used the public registry. The original worktree stayed clean. No hosted GitHub Actions run or production credentials.

|Check|Observed result|
|---|---|
|pnpm install --offline --frozen-lockfile --ignore-scripts|Passed from package cache. 221 reused packages.|
|pnpm verify|Passed. Production compiler, formatter, ESLint with zero warnings allowed, TypeScript, tests and pnpm audit.|
|Vitest|15/15. Every campaign relation has RLS. Tested visitor and five staff identities, AAL1 denial, staff grants, audit immutability, private text, closed schemas, unsafe hosting and all seasons.|
|Playwright|12/12 including two HTTP boundary checks, nine journeys and a lab performance test. No retries.|
|axe and reflow|Chromium 360 × 800 CSS pixels across all 12 paths. Also dark and large settings, four Results states and unlocked feedback. No violations in selected WCAG A/AA tags on these states.|
|Preview|Protected Agenda, noindex, unlock, per-browser season changes and receipt of page, season and comment in staff Inbox. Separate port.|
|Default build|119,693 bytes home estimate and 83,767 bytes JS. Gzip estimate covers HTML, first-party static JS import graph, stylesheet, font and SVG. Excludes headers, runtime JSON and later requests.|
|APP_MODE=production pnpm build|Passed production-only fixture check. 118,717 bytes and 82,791 bytes JS. Build only, no provider requests or hosted smoke.|
|LCP|820 ms in one cold Chromium measurement at 150 ms latency, 1.6 Mbit/s down, 750 kbit/s up and 4× CPU slowdown.|
|k6 2.4.0|load/smoke.js on port 3181. 2 virtual users, 24/24 checks, 3.52 requests/s, p95 92.06 ms and zero failed requests.|
|Supply chain|pnpm audit reported no known vulnerabilities. Custom high-confidence secret patterns checked the tracked tree, local Git patch history and browser JS. See R48 for licence review.|

## Defensive simulations and limits

The local boundary suite checked invalid shape, size, proof and origin, duplicate protection, private decision denial, blocked preview data, role separation, logout and per-device limits. SQL ran against synthetic staff identities and records. No observed critical or high finding in this scope. There is no independent assurance of absence.

[H](../security/playbook-mapping.md) is a control map. This was a bounded Tier A subset, not a certified full UHAP run. No campaigns against accounts, offensive discovery, exploit generation, destructive resource tests, chaos, brute force or traffic beyond the local app. No guard certificate, formal SCC proof, mutation score, external secret scanner, authenticated provider, penetration test, backup, recovery or hosted alert drill.

Unverified gates include local Supabase CLI stack (Docker unavailable), actual Auth enrolment and JWT revocation, Redis concurrency and recovery, Turnstile, WAF, production secrets, database network restrictions, Sentry receipt, manual keyboard and screen reader review, real Android and Safari, five student sessions, field LCP, CLS, INP, SLA, burst, sustained writes, spike and soak. Local test sign-in and fictional sign-up cannot prove those. The 10,000-user script has not run. See 10 and R50.

Reproduce from README. Run local k6 separately with a disposable production build in local mode on 127.0.0.1 port 3181 and k6 run --no-usage-report load/smoke.js. Use a fresh process and synthetic data. Keep staging and production disconnected.

Covers F-01–14, X-01–22, D-01–13.
