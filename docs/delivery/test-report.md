ID R47 · Open record · v1 · Owner Engineering · 27 December 2026 · Inputs 11, 10, 08

# Security, accessibility and load test reports

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

## Community run · 3d16a83, d09c744 and 5bf0af4

**Local evidence only.** The isolated checkout used a frozen offline install, no secrets, no remote and synthetic fixtures. Thirty-one Vitest cases passed across four files. All 18 Chromium journeys passed in the full rerun. The separate production build passed including sample exclusion. Formatting, ESLint, TypeScript and dependency audit passed. No known vulnerabilities were reported by the registry check.

|Area|Observation|
|---|---|
|Chat|Guest submission with agenda reference, approval, reply, one reaction and withdrawal across visitor and publicity sessions. Repeat and permuted reaction events compared with distinct counts.|
|Privacy|Optional fictional details, People visibility, erasure, rejection of unknown fields and unsigned control requests, role and owner checks. 35 campaign tables checked for RLS.|
|Studio|Chromium fake microphone and camera. The manager previewed, published and stopped a local session. Another browser session decoded frames with a nonzero width and advancing playback. A downloaded recording was non-empty. The player disappeared after stop. The after-season gate blocked camera start before the campaign rehearsal.|
|PWA|Manifest, PNG dimensions, install menu, Cache Storage allowlist and offline navigation checked. No claim of a physical installation.|
|Performance|776 ms LCP on the throttled local Chromium test. Production Home estimate 125,367 bytes including 87,579 bytes JS. Worker, icons, manifest and offline page add 21,180 bytes using the same gzip estimator, totalling 146,547 bytes before dynamic API data and headers.|
|k6|Local port 3181 with the production-compiled assets. Two virtual users, 24/24 page checks, p95 145.67 ms. Four virtual users, 32/32 room checks, p95 15.37 ms at 3.78 requests/s. Four initial reads and 28/28 unchanged 304 responses with no body on a quiet board. No real edge-cache hit rate measured.|

The first integrated run exposed a test-order assumption. The previous journey left the site in the after season. The updated test asserts the correct refusal, then uses the manager UI to enter a permitted season before requesting media. No policy was relaxed. An initial k6 options warning was resolved by setting maximum duration on explicit per-user scenarios. Both workloads were rerun.

The new tests do not validate managed WHIP/WHEP delivery, cellular NAT traversal, provider access controls, real camera hardware, signed hosted accounts, production Redis scripts or Supabase policies, live captions, personal-data approval, installation on every browser, moderation throughput, burst joins or sustained 10,000-viewer service. Do not run load tests against a live site. See [the runbook](../operations/community.md) and [capacity reasoning](../architecture/adr/11.md).

## Earlier local run · 542594c

**Release remains on hold.** On the isolated checkout, frozen offline installation with the updated lockfile succeeded. No .env.local or real credentials were copied. This revision includes both migrations, structured approval gates, poll correction and SSR refresh. The earlier baseline is retained below to distinguish the runs.

|Test|Observed on 27 December 2026|
|---|---|
|pnpm verify|Exit 0, including fresh Next build, 61 paths, 299 catalogue links, format, lint, types, tests, budget and dependency audit|
|Vitest|23 passed in three files. 17 database and policy, 2 editorial, 4 Supabase session tests.|
|Playwright|13 passed with one worker. Added informal poll tally, preview map, kit, trivia, polling and after-season regression. Includes axe, role, review, duplicate and offline checks.|
|Performance|121,217 bytes including 85,291 bytes JS on the standard build. One throttled Chromium LCP of 732 ms.|
|APP_MODE=production pnpm build|Exit 0. Next Proxy recognised. 120,097 bytes home and 84,171 bytes JS. No sample markers detected by the build guard.|
|k6 2.4.0|Fresh loopback run on the production-compiled shell with two virtual users. 24/24, 3.52 requests/s, p95 119.28 ms, zero HTTP failures.|
|pnpm audit|No known vulnerabilities reported. This is a registry snapshot.|
|Remaining provider proof|The SSR test uses an in-process mock response to check cookie propagation. No hosted connection or privileged migration, production provider session, or real staff login tested.|

Database evidence includes a 34-table RLS check, a table-grant allowlist, column-update checks, AAL1 and the role matrix on sensitive operations. The tally trigger test proves a repeated device increments once, the visitor cannot read poll response identities and the runtime cannot edit the count. It does not prove every role/action pair against live Supabase. The client-side QR, photo, notification and later-feature limits are recorded in [COVER](coverage.md).

## Earlier local evidence · fa2f962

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


Follow-up local check on the refreshed main checkout · The footer install action opened onboarding. A guest submitted a question, a manager approved it and selected it in the live studio. The viewer saw the featured question at 360 px and received only one audio track in Audio only mode. Ending the session removed the player. Two isolated Chromium contexts used synthetic media. The local server was restarted after rehearsal to clear test records.

Covers F-01–14, X-01–22, D-01–13.
