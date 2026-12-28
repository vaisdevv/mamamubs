ID R42 · Open record · v1 · Owner Engineering · 27 December 2026 · Inputs 00

# Progress log and decision notes

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

## Phase 1 · Documentation

Created 61 indexed items, 49 product cases, capacity targets and decision records. Checked list against paths. Legal and owner approval remain open. Next map H and complete security controls.


## Phase 2 · Security design

Mapped 79 catalogue modules and their 299 probe references, campaigns and release gates. Added S28, 08 and provider settings. Execution, provider configuration and independent review pending. Next build local controls.


## Phase 3 · Foundation

Pinned toolchain, migration, server capabilities, validation and CI definition added. Disposable PostgreSQL ran locally. Fifteen Vitest checks passed and pnpm audit reported no known vulnerabilities. No Docker, Supabase Auth, live Redis or WAF evidence. Full clean build, workflow and browser gates depend on the UI assets and are tracked through R47. Next implement the public and staff surfaces.


## Phase 4 · Product

Implemented the public hubs, optional activities, preview controls and five staff views. Nine local browser journeys passed after correcting a dark-mode contrast transition. Mobile supporter rehearsal uses reserved fictional contacts only. Later commitments, logistics, identity verification, outreach, live media and election workflows are incomplete or gated. Next run the clean checkout, bounded security checks, performance and load tests.


## Phase 5 · Verification

fa2f962 passed clean-clone pnpm verify, production sample exclusion, local access checks, 12 browser cases and 24 k6 reads. R47 records counts and gaps. No critical or high finding observed in the executed subset. Full hardening, external dependencies, actual phones and staging capacity remain unverified. Next complete the developer and client handoff.


## Phase 6 · Developer handoff and owner-requested Supabase integration

SETUP, REVIEW, COVER and R47 are available. The production build and protected 360 px review passed locally. After follow-up, Supabase public configuration was validated in an ignored local file. Added the client, server and Proxy helpers, preserved MFA and tested the provider boundary with a local double. At 542594c the clean checkout passed 23 Vitest and 13 browser cases. k6 passed all 24 local checks. No real account queries, schema changes, hosted setup, push, client link or deployment. Superior accepted project and progress context under the explicit owner exception. This is a local completion claim. Next use SETUP to select the project environment, check the migrations and grants, enrol staff and complete the release checklist.


## Community extension · 27 December 2026

Implemented /chat, private opt-in profiles, the existing moderation workflow for chat, internal references, five reactions, local Campus pairs, manager studio and viewer, PWA installation and offline fallback. Added a third migration. The isolated checkout passed 31 unit/integration cases and 18 browser cases. The production build and bounded k6 rehearsals passed. R47 documents synthetic coverage and remaining limits. No hosting, production contact capture, real streaming input, 10,000-user load, live database change or deployment. Next use COMMUNITY and SETUP for reviewed provisioning and real-device testing.

## Integrated student experience · 28 December 2026

Combined the notebook, day-in-Nakawa route and poster typography across Home, Agenda and Quiz. Added explicit choice on ties, keyboard focus between questions, filter history, topic-aware issue and question links, inline validation and a scoped copy fallback. Public routes retain the existing season and permission gates. The local build, 31 unit tests and 20 browser cases passed. See the [design review](../delivery/design-review.md) for test conditions, performance variation, evidence gaps and the five-student script. Next obtain independent assessment on real devices, including a screen reader, and complete content and release approvals. No hosted deployment or database migration.

Covers F-01–14, X-01–22, D-01–13.
