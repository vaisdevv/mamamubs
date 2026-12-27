ID R48 · Open record · v1 · Owner Engineering · 27 December 2026 · Inputs 12, 05

# Dependency and licence register

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

Use the lockfile for package integrity and exact transitive versions. Generate a licence inventory per release. Review runtime distribution, fonts and generated assets separately. For each exception record package, version, origin, SPDX licence, shipped path, obligations, advisory, reviewer and remediation deadline. Block unresolved high severity and unlicensed material.


Run pnpm licenses list --json to regenerate locally. The Windows resolution includes MIT, ISC, Apache, BSD, BlueOak and OFL entries, MPL builds of axe and Lightning CSS, CC-BY caniuse-lite, a combined Apache and LGPL native Sharp binary and an FSL Sentry entry. Review notably FSL terms, native redistribution and applicable attribution before shipping. The Plus Jakarta Sans licence travels with the webfont in public/build. No legal clearance claimed.

Version evidence on 27 December 2026 used npm latest metadata with [Next installation](https://nextjs.org/docs/app/getting-started/installation), [pnpm](https://pnpm.io/installation), [Tailwind](https://tailwindcss.com/docs/installation/framework-guides/nextjs), [Zod](https://zod.dev), [Vitest](https://vitest.dev/guide/), [Playwright](https://playwright.dev/docs/intro) and [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/). See ADR-10 for TypeScript 6.0.3 versus 7.1.2. The typescript-eslint 8.77.0 peer range ends before 6.1. All direct package versions are in package.json and resolutions in pnpm-lock.yaml.


Auth integration · @supabase/supabase-js 2.121.0 and @supabase/ssr 0.12.7 are direct pins. Existing agent guidance was available locally. No global skill installation or second lockfile is required.

Covers F-01–14, X-01–22, D-01–13.
