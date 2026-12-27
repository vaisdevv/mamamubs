# Mama MUBS Campaign Platform: Documentation Master Plan

**Version 0.1, 27 December 2026.** Candidate: Hadilah Nanganda, BBA Year 2, for MUBS Guild President.

This file plans the documents that will be used to build the platform. It records what we are building, the limits it must hold, the security it needs, and what each later document must contain before anyone writes code from it. When a later document disagrees with this one, stop and resolve it here first.

## 0. How to read it

| Tag | Meaning | May it be built? |
|---|---|---|
| **[C]** Confirmed | Ticked or written by the candidate, or stated by the developer | Yes |
| **[P]** Proposed | Our engineering or content suggestion | Yes for architecture. Content needs her approval |
| **[O]** Open | Nobody has answered | No. See Section 17 |

Requirement words: **MUST** blocks release, **SHOULD** can slip with a written reason, **MAY** is optional.

A warning about sources: the completed questionnaire holds our suggestions beside her answers. Only yellow ticks and black text count as **[C]**.

## 1. Product brief

### 1.1 Problem and goal
A student who has never met Hadilah should understand within two minutes, on a phone using mobile data, what she stands for and what to do next. **[C]** The site turns that visit into a quiz result, a question, a pledge, a share or a volunteer, and shows the campaign team what students care about.

### 1.2 Audience
All faculties at Nakawa, with day students, hostel residents and first years as the core. **[C]** Most arrive on phones over mobile data. **[C]**

### 1.3 Brand and voice
Black and orange, light by default with optional dark mode, MUBS logo, warm, youthful, polished, trustworthy, friendly, professional, community-minded. A little motion. **[C]** Avoid red, yellow and green. **[C]** Display name "Mama MUBS". **[C]** Domain mamamubs.com (availability unchecked). **[O]**

### 1.4 Success measures [P]
| Measure | Target | How measured |
|---|---|---|
| Quiz completion | 60% of quiz starts | Funnel events |
| Visit to pledge | 8% | Funnel events |
| Questions answered | 90% of top voted within 7 days | Question inbox |
| Uptime during campaign | 99.9% | External monitor |
| Page usable on slow 4G | under 3 s | Lab and field tests |

Her figure of 10,000 **[C]** has no unit. Do not use it as a vote target until she says what it counts. **[O]**

### 1.5 Out of scope
Casting or counting official votes, payments or donations, native apps, "Promise of the day", Luganda or Swahili page versions, message A/B testing, and a rumour watch log. The last four were marked No or Skip. **[C]** The site must never present itself as an official MUBS or electoral commission system.

## 2. People and permissions

| Role | Can do | Cannot do |
|---|---|---|
| Visitor | Read, take quiz, share, submit questions and issues | See other people's data |
| Supporter | Visitor actions plus pledge, volunteer, ambassador link | Publish anything without moderation |
| Candidate (owner) | Everything, including approvals and exports | |
| Campaign manager | Everything except deleting the project or changing the owner | |
| Publicity lead | Content, questions, moderation, events | Export supporter records |
| Mobilisation lead | Supporter list, segments, election day checklist | Publish content |
| Developer (operator) | Deploy, logs, backups | Routine browsing of supporter data |

Candidate, manager and publicity lead have dashboard access, and candidate, manager and mobilisation lead may see individual supporter data. **[C]** The limits in the table are **[P]**. Every staff account MUST use multi-factor authentication. No shared logins.

## 3. Functional requirements

Phase keys: **R1** launch, **R2** engagement, **R3** mobilisation and polling, **R4** after polling.

### 3.1 Core public features

| ID | Feature | Behaviour that must be specified | Priority | Phase |
|---|---|---|---|---|
| F-01 | Home | One main button "Take the quiz"; story, priorities, latest updates | MUST [C] button | R1 |
| F-02 | About me | Story, record, photos. Only facts she supplies | MUST | R1 |
| F-03 | Agenda | Promise pages with beneficiary, method, cost, timing, status | MUST | R1 |
| F-04 | Fix My Campus | Submit, categorise, upvote, team verified badge, anonymous option, statuses Promised / In progress / Delivered, monthly "You said, we did". Moderated before public | MUST [C] | R1 |
| F-05 | Match quiz | 10 swipe questions, under 2 minutes, "You and her agree on N of 10", share card, next step. Works without an account; scoring runs in the browser | MUST [C] | R1 |
| F-06 | Ask the candidate | Submit, upvote, weekly answers by text, voice or video, anonymous option, notify if a contact was given | MUST [C] | R1 text, R2 media |
| F-07 | Pledge frame generator | Photo plus frame, course and reason, exported on the device. The photo MUST NOT be uploaded | MUST [C] | R2 |
| F-08 | Campaign trail | Weekly stops, RSVP, "Request a visit", calendar file | MUST [C] | R2 |
| F-09 | Polling day page | Verified date and place, checklist, countdown, self-reported "I voted", thank you state | MUST [C] | R3 |
| F-10 | Ambassadors | Personal link, weekly tasks, leaderboard, certificates. Rewards only if rules allow | MUST [C] | R2 |
| F-11 | Location QR codes | One code per place, location greeting, attribution | MUST [C] | R2 |
| F-12 | WhatsApp sharing | Share button on every promise, preview images, channel link, low data mode | MUST [C] | R1 |
| F-13 | My Manifesto | Pick concerns, course, year and residence; get three promises and a card | SHOULD [C] | R2 |
| F-14 | How we pay for it | Simple cost ranges, funding source, documents | SHOULD [P] | R3 |

### 3.2 Extra features

| ID | Feature | Pick | Phase |
|---|---|---|---|
| X-01 | Student stories wall | Yes [C] | R2 |
| X-02 | Guild 101 | Yes [C] | R1 |
| X-03 | Live promise tracker, updated each semester after election | Yes [C] | R1 view, R4 use |
| X-04 | Myth vs fact | Yes [C] | R2 |
| X-05 | Poll of the week with live results | Yes [C] | R2 |
| X-06 | Rate your campus | Yes [C] | R2 |
| X-07 | Host a hall chat request | Yes [C] | R2 |
| X-08 | WhatsApp sticker pack (downloadable) | Yes [C] | R2 |
| X-09 | Printable campaign kit | Yes [C] | R2 |
| X-10 | Endorsements, each with recorded consent | Yes [C] | R2 |
| X-11 | Debate and live events page | Yes [C] | R3 |
| X-12 | Special group pages | Yes [C] | R3 |
| X-13 | Opportunity board | Yes [C] | R2 |
| X-14 | Campus trivia | Yes [C] | R3 |
| X-15 | Campaign diary gallery | Yes [C] | R2 |
| X-16 | Merch requests (rules permitting) | Yes [C] | R3 |
| X-17 | Weekly digest | Yes [C] | R3 |
| X-18 | Vote buddy (commit two friends, without collecting their numbers) | Yes [C] | R3 |
| X-19 | Ask me anything live, in site, with live questions | Yes [C] | R3 |
| X-20 | Accessibility settings | Yes [C] | R1 |
| X-21 | Short posts and short videos, moderated comments | [C] | R2 |
| X-22 | Meet the team, voice notes, club pages, suggestion box, thank you page | Maybe [C] | Backlog, R4 for thank you |

**X-19 needs its own decision.** 10,000 viewers at 500 kbps is 5 Gbps, about 2.25 TB per hour. Do not build a video server. Embed a managed streaming service inside the page and keep our own question queue beside it. The design document MUST price at least two services and include an audio-only option. **[P]**

### 3.3 Team dashboard

| ID | Tool | Priority | Phase |
|---|---|---|---|
| D-01 | Issue heatmap by faculty, year, campus | MUST [C] | R2 |
| D-02 | Source tracker (QR, group, post) | MUST [C] | R1 |
| D-03 | Question inbox with topics and draft replies | MUST [C] | R1 |
| D-04 | Election day checklist | MUST [C] | R3 |
| D-05 | Morning summary by email | MUST [C] | R2 |
| D-06 | Conversion funnel | SHOULD [C] | R2 |
| D-07 | Supporter list and broadcasts | SHOULD [C] | R2 |
| D-08 | Vote gap tracker | SHOULD [C] | R3 |
| D-09 | Volunteer tasks | SHOULD [C] | R2 |
| D-10 | Content calendar | SHOULD [C] | R2 |
| D-11 | Reports, exports, printable weekly sheet | SHOULD [C] | R2 |
| D-12 | Moderation queue, content editor, roles, audit log | MUST [P] | R1 |
| D-13 | Instant alert for slander, negativity, complaint spikes | MUST [C] trigger | R2 |

Election day mode shows only who has **not self-reported** voting. It cannot and must not try to know how anyone voted. Draft replies (D-03) are never sent without a person approving them. **[P]**

### 3.4 Acceptance criteria format
Every requirement in the specification MUST carry at least one testable case:

> Given a visitor who has already upvoted an issue, when they upvote it again from the same device, then the count does not change and the button shows as selected.

It MUST also state the empty, loading, error, offline and abuse cases.

## 4. Quality requirements

### 4.1 Capacity
| ID | Requirement |
|---|---|
| Q-CAP-1 | 10,000 concurrent visitors browsing, each acting about every 20 s, about 500 page or data requests per second sustained |
| Q-CAP-2 | Burst of 1,500 requests per second for 5 minutes (a link lands in large groups, or polling morning) |
| Q-CAP-3 | 100 writes per second sustained, 300 for 60 s |
| Q-CAP-4 | Error rate below 0.1% at sustained load, below 1% in burst |
| Q-CAP-5 | p95 cached read under 300 ms at the edge, p95 write under 800 ms |

The write figures are deliberately generous **[P]**: 5% of 10,000 people acting once a minute is only about 8 writes per second.

### 4.2 Performance budget
First load under 250 KB compressed on the home page, JavaScript under 120 KB, LCP under 2.5 s on a mid-range Android over slow 4G, INP under 200 ms, CLS under 0.1. Low data mode serves no video and small images. A CI check fails the build when a budget is exceeded.

### 4.3 Availability and recovery
99.9% during the campaign. Zero planned downtime in the final 72 hours. Recovery point 1 hour (15 minutes on polling day), recovery time 1 hour. A restore MUST be rehearsed before launch.

### 4.4 Accessibility and compatibility
WCAG 2.2 AA. Keyboard and screen reader support, text resizing, high contrast, captions on video, a button alternative to every swipe. Current and previous two versions of Chrome, Safari and Firefox, plus the in-app browser that WhatsApp opens. Black text on orange; white small text on orange usually fails contrast and must be checked.

## 5. Architecture direction

Settle these in decision records before writing the design. All are **[P]**.

| Decision | Recommendation | Reason |
|---|---|---|
| Frontend | Next.js, TypeScript, static generation with timed or on demand revalidation | Most traffic never reaches a server or database |
| Server logic | Next.js route handlers, one modular codebase | A separate FastAPI service adds deployment and attack surface for no current gain |
| Database | Supabase PostgreSQL, pooled (transaction mode) connections, row level security on every table | Relational data, roles, backups |
| Counters, limits, queues | Managed Redis (for example Upstash) | Absorbs votes and polls without row contention |
| Edge and firewall | One edge: the host's CDN and firewall, plus bot challenge (Cloudflare Turnstile) | Two stacked CDNs complicate caching and client IP handling |
| Public live data | Poll cached JSON every 15 to 30 s with random jitter | No 10,000 open sockets |
| Realtime | Staff dashboard only | Keeps connection count tiny |
| Media | Image CDN; video on a managed host | Bandwidth and encoding are solved problems |
| SMS | Africa's Talking, only where verification earns its cost | Already familiar, costs per message |

Public realtime is avoided on purpose. Supabase Realtime's documented default is [500 concurrent connections on Pro and 10,000 on Pro without a spend cap](https://supabase.com/docs/guides/realtime/limits), and it is billed by peak. Plan limits change, so re-check every provider's limits and prices when the capacity plan is written.

### 5.1 System shape
```mermaid
flowchart LR
  S[Student phone] --> E[Edge CDN and firewall]
  E -->|cached pages and JSON| S
  E --> A[Server routes: validate, limit]
  A --> R[(Redis: counters, limits, queue)]
  A --> D[(PostgreSQL)]
  R --> W[Scheduled worker: batch writes, digests, alerts]
  W --> D
  T[Team dashboard, MFA] --> E
```

### 5.2 Failure behaviour
| Failure | What the student sees |
|---|---|
| Database down | All pages still load from cache; forms say "saved on your phone, will retry" and do retry |
| Redis down | Reads continue; writes use strict fallback limits; counts show last value |
| SMS provider down | Pledging works unverified; verification offered later |
| Stream service down | Event page shows a notice and accepts questions |
| Heavy attack | Challenge mode on, non-essential writes off by feature flag, static site stays up |

Every non-core feature MUST have a kill switch.

## 6. Data design

### 6.1 Entities
`staff_user, role, supporter, consent_record, issue, issue_vote, question, question_vote, answer, promise, promise_status_history, quiz_version, quiz_response, poll, poll_vote, rating, event, rsvp, visit_request, ambassador, referral, qr_source, task, post, comment, endorsement, media_asset, opportunity, pledge, vote_self_report, moderation_action, alert, analytics_event, audit_log`

### 6.2 Rules
- UUID keys. Timestamps in UTC, shown in East Africa Time.
- Phone numbers stored in E.164 form, unique, encrypted or access restricted.
- Uniqueness constraints stop duplicate votes; the database enforces this, not only the page.
- Writes that may be retried carry an idempotency key.
- Anonymous means no name shown and no supporter link stored. Abuse controls use a salted device hash deleted after 30 days.
- Analytics events hold no names or phone numbers.
- Audit log is append only.
- Schema changes only through versioned migrations.

### 6.3 Identity, by level of risk
| Level | Needs | Allows |
|---|---|---|
| 0 Anonymous | Signed device token, bot challenge when suspicious | Read, quiz, submit for moderation, upvote, poll |
| 1 Pledged | Name and phone, explicit consent | Pledge, RSVP, notifications |
| 2 Verified | SMS code | Ambassador leaderboard, commenting |

Level 0 counts can be gamed by someone with many devices. Label polls as informal and never publish them as evidence of who is winning.

## 7. Security plan

No system can be promised unbreakable. The target is that attacks are expensive, contained, noticed quickly and recoverable.

### 7.1 Assets
Supporter contacts and opinions, staff accounts, the domain, published content (a defaced promise is the worst public failure), availability on polling day, secrets and backups.

### 7.2 Threats and controls
| Threat | Controls |
|---|---|
| Volumetric or application flood | Edge caching, host DDoS protection, firewall rules, challenge mode, kill switches, spend alerts |
| Bots stuffing votes or spamming | Turnstile, device tokens, layered limits, anomaly alerts, moderation |
| Staff account takeover | MFA, short sessions, secure cookies, login limits, alert on new device, least privilege |
| Broken access control | Server side checks on every route plus row level security; tests for each role against each table |
| Injection and script attacks | Schema validation, parameterised queries, output encoding, no raw HTML from users, strict Content Security Policy |
| Cross site request forgery | SameSite cookies, origin checks, tokens on state changes |
| Malicious uploads | Visitors upload nothing in R1; later uploads are type checked, size capped, re-encoded, stripped of location data |
| Secret leakage | Secret manager, secret scanning in CI, rotation, service key never in the browser |
| Dependency compromise | Lockfile, pinned versions, automated audit, review before adding packages |
| Domain or social hijack | Registrar lock, MFA, owned by the candidate or a named trusted person |
| Insider export of contacts | Role limits, logged exports, watermark, removal when someone leaves |
| Impersonation sites | Publish the one official address on all posters; monitor lookalikes |

### 7.3 Rate limiting and shared addresses
Campus Wi-Fi and mobile carriers can put many students behind one IP address. A tight per-IP limit would block real supporters. Limit mainly by device token and action, keep IP limits loose, and answer suspicious traffic with a challenge before a block. **[P]**

Starting values, to be tuned in testing: question or issue 3 per device per 10 minutes; upvote 30 per minute; SMS code 3 per number per hour and a daily spend cap; staff login 5 failures per 15 minutes per account.

### 7.4 Verification
Design to OWASP ASVS level 2 and check against the OWASP Top 10. Before launch: automated static, dependency and secret scans; manual authorisation tests; an abuse test on every write route. No open critical or high findings at release.

### 7.5 Incident response
Detect, contain (kill switch, revoke sessions, rotate keys), preserve logs, assess data exposure, notify, recover, write up. The runbook MUST name who decides and who posts publicly. Those names are **[O]**.

## 8. Privacy and electoral compliance

This is engineering planning, not legal advice. Have someone qualified check it.

- The Data Protection and Privacy Act, 2019 treats **political opinion** as special personal data (section 9). It [may be processed where given freely and with consent](https://media.ulii.org/media/legislation/18002/source_file/b6ae5cce4290322a/2019-9.pdf), among other grounds. Pledges, poll answers and quiz results tied to a person fall in this area, so consent MUST be explicit, separate and unticked by default, and quiz answers SHOULD stay anonymous.
- Section 13 lists what people must be told before collection: data, controller, purpose, recipients, rights, retention and more. The privacy notice MUST cover each.
- Section 8 restricts children's data. Ask supporters to confirm they are 18 or older before storing contacts.
- Section 19 covers storage outside Uganda. Record the hosting region and obtain consent or confirm adequate protection.
- Section 23 requires immediate notification to the Authority after unauthorised access.
- Registration with the Personal Data Protection Office is required of those collecting personal data. Decide who registers as controller, and start now. **[O]**
- Offer access, correction, deletion and opt out, from a simple form.
- Proposed retention: delete or anonymise supporter data within 30 days after polling unless the person opts to stay. **[P]**
- MUBS electoral rules on campaign dates, online campaigning, spending, rewards, merchandise and use of the name and logo have not been obtained. **[O]** Features F-09, F-10, X-16 and X-18 cannot be released without this check.

## 9. Experience, content and moderation

**Navigation [P]:** Agenda, About me, Fix My Campus, Quiz, Ask me, Vote day. Important items within two taps.

**Priorities in her words [C]:** visibility, success, create an impact, voice of the voiceless, solicit support, subtle educational information on school activities. Turn these into student-facing themes only with her approval.

**Issues ticked [C]:** Wi-Fi and data, canteen prices, internships and jobs.

**Content rules:** no invented achievements, quotes, endorsements or figures. Seed content in development is clearly marked and blocked from production by a release check. No photo of a person without recorded consent. Posts weekly. **[P]**

**Moderation:** user text is hidden until approved in R1. Targets: 12 hours normally, 2 hours in the final week. Rules cover abuse, threats, hate, personal data and unverified claims about rivals. She chose to ignore attacks and keep to the agenda, yet also asked for Myth vs fact and slander alerts. Proposed rule: ignore insults, correct only false factual claims, with her approval. **[O]**

## 10. The documentation set

Each document lives in `/docs`, is versioned in Git, and starts with: ID, version, status (Draft, Review, Approved), owner, date, inputs, open questions.

| ID and file | Purpose | Must contain | Done when | Needs |
|---|---|---|---|---|
| 01 `product-requirements.md` | What and why | Goals, users, personas, journeys, scope, every ID in Section 3, metrics, phases | Candidate approves scope | This plan |
| 02 `functional-spec.md` | Exact behaviour | Per feature: flows, fields, validation, limits, states, permissions, messages, acceptance cases, analytics events | Every MUST has tests a stranger could run | 01 |
| 03 `ux-content-spec.md` | How it looks and speaks | Sitemap, wireframes for each screen at 360 px and desktop, design tokens, components, motion, copy deck, quiz questions, share cards | Orange/black contrast passes; she approves copy | 01 |
| 04 `architecture.md` | System design | Context, container and component diagrams, data flows, caching table per route, failure modes, quality attribute trade-offs | Each Section 4 target has a named mechanism | 02 |
| 05 `adr/` | Decisions | One file per decision: context, options, choice, consequences | All Section 5 rows recorded | 04 |
| 06 `data-model.md` | Data | ER diagram, table and column dictionary, constraints, indexes, access policies, retention, migrations | Every field has a purpose and a retention period | 02 |
| 07 `api-spec.md` | Contracts | OpenAPI: route, auth, schema, errors, limit, cache rule, idempotency | Client and server types generate from it | 02, 06 |
| 08 `security.md` | Protection | Threat model per data flow, controls, role matrix, headers, secrets, abuse cases, verification plan | Every threat has a control and a test | 04, 07 |
| 09 `privacy-compliance.md` | Law and rules | Data inventory, lawful basis, consent text, notice, rights process, processors, region, electoral rule register | Reviewed by a qualified person | 06 |
| 10 `capacity-performance.md` | Load | Traffic model, budgets, provider limits and prices (dated), cost per scenario, load test scripts, scaling and spend caps | Targets tested on a production-like setup | 04, 07 |
| 11 `test-strategy.md` | Proof | Unit, integration, end to end, access control, accessibility, device, load, spike, soak, restore tests; test data rules | Traceability matrix is complete | 02, 08, 10 |
| 12 `engineering-standards.md` | How we build | Repo layout, TypeScript strict, linting, naming, branching, review, commits, CI gates, definition of done, rules for coding agents | CI enforces it | 05 |
| 13 `devops-release.md` | Shipping | Environments, pipeline, variables, migrations, flags, preview, rollback, backups | A rollback has been rehearsed | 04, 12 |
| 14 `operations-runbook.md` | Running it | Monitors, alert thresholds, on call, incidents, polling day plan, kill switches, restore steps | Another person can follow it unaided | 08, 13 |
| 15 `team-admin-guide.md` | Training | Posting, moderating, answering, exporting, account hygiene | A team member completes each task alone | 02, 03 |
| 16 `build-plan.md` | Order of work | Vertical slices, tasks with file scope, inputs, outputs, tests, dependencies | Each task fits one focused session | All above |
| 17 `handover-closure.md` | Afterwards | Ownership, costs, data deletion, archive, promise tracker mode | Owner signs off | 09, 14 |

`traceability.csv` links requirement, design section, task and test.

### 10.1 Rules for generating each document
Give the writing agent this plan, the listed inputs, and these instructions:

1. Use requirement IDs exactly. Never renumber; retire with a note.
2. Do not add features or facts. Put gaps under "Open questions".
3. Mark every statement about her as [C], [P] or [O].
4. State numbers with units. Replace "fast" and "secure" with a testable target.
5. Check current limits, prices and law from primary sources, and date them.
6. Cover success, empty, error, abuse and permission-denied paths.
7. End with a list of the requirement IDs covered.

### 10.2 Review gates
| Gate | Must be approved | Unlocks |
|---|---|---|
| G1 Scope | 01, open questions triaged | Specification and design |
| G2 Design | 02 to 09 for R1 features | Coding |
| G3 Readiness | 10, 11, 13, 14, test results | Public launch |
| G4 Each later release | Updated docs and tests for that phase | Release |

## 11. Engineering principles
Modular design with clear boundaries; the simplest thing that meets the targets; secure defaults and deny by default; least privilege; defence in depth; validate at every trust boundary; static first; idempotent writes; graceful degradation; everything as code; measure before optimising; accessibility from the first screen. Small pull requests, tests with the change, no direct commits to main.

**CI gates:** format, lint, types, unit and integration tests, access policy tests, build, bundle budget, accessibility scan, dependency and secret scans. A failure blocks merge.

**Definition of done:** acceptance cases pass, reviewed, logged and monitored, errors handled, documented, traceability updated, checked on a real low-end phone.

## 12. Schedule

"16th January" appears in the questionnaire's rollout section without a label. **[O]** If it is the launch date, there are 20 days, and full documentation followed by the full feature list will not fit safely.

| Dates | Work (assuming a 16 January launch) |
|---|---|
| 28 to 30 Dec | Answer blockers, documents 01 to 03 for R1, G1 |
| 31 Dec to 2 Jan | Documents 04 to 09, 12, 13 for R1, G2 |
| 3 to 10 Jan | Build R1 in slices: foundation and roles, content pages, quiz, issues and questions, dashboard inbox and source tracking |
| 11 to 13 Jan | Load, security, accessibility, restore tests; documents 10, 11, 14 |
| 14 to 15 Jan | Fix, content approval, freeze, G3 |
| 16 Jan | Launch R1 |
| From 17 Jan | R2, then R3 once polling date and rules are confirmed |

**R1 scope:** F-01 to F-06 (text answers), F-12, X-02, X-03 view, X-20, D-02, D-03, D-12, privacy notice and monitoring. Supporter phone collection waits for consent text and a registration decision. If time runs short, cut features, never the security or restore checks.

## 13. Load and launch verification

Run on a production-like environment, after telling the providers if their terms require it.

| Test | Shape | Pass |
|---|---|---|
| Baseline | 500 users, 10 min | Budgets met |
| Target | Ramp to 10,000 over 10 min, hold 30 min | Q-CAP-4 and Q-CAP-5 |
| Spike | 500 to 10,000 in 1 min | No sustained errors; recovers in 2 min |
| Write storm | 300 writes per second for 60 s | Nothing accepted is lost, no duplicates |
| Soak | 2,000 users, 4 h | No growth in errors or latency |
| Failure | Turn off database, then Redis | Behaviour matches 5.2 |

Use realistic mixes and many source addresses. A test from one machine against cached pages proves little.

**Launch checklist:** domain owned and locked; MFA on all accounts; row level security verified; no seed content; consent and privacy pages live; backups restored once; alerts reach a real phone; spend caps and alerts set; rollback tried; official address printed on QR material.

## 14. Monitoring
External uptime checks; error tracking; request rate, latency, errors, cache hit ratio (aim above 90% for reads), database connections and slow queries, queue depth, SMS spend, failed logins, moderation backlog. Each alert has an owner and a runbook step. Logs exclude phone numbers and message bodies.

## 15. Change control
A change records: request, reason, affected IDs, effect on security, capacity and schedule, decision, approver. Update the documents in the same pull request as the code. No new features in the final 72 hours before polling.

## 16. Risks

| Risk | Likelihood | Impact | Response |
|---|---|---|---|
| Too much scope for the time | High | High | R1 freeze, phase gates |
| Her content arrives late | High | High | Content deadline 7 January; hide unready sections |
| Electoral rules restrict features | Medium | High | Obtain rules now; feature flags |
| One developer unavailable | Medium | High | Runbooks, a second trusted account holder |
| Bot manipulation of public counts | Medium | Medium | Moderation, informal labels |
| Unexpected provider bill | Medium | Medium | Spend alerts and caps, caching. A hard cap can also take the site offline, so set it knowingly |
| Data leak | Low | Severe | Minimal collection, access tests, MFA |
| Harassment through forms | Medium | High | Pre-moderation, preserve evidence, escalation |

## 17. Open questions

**Blocking G1**
1. Is 16 January the launch date? When is polling?
2. Where are the electoral rules, and who at the electoral commission confirms them?
3. Who registers as data controller, and who owns domain and hosting?
4. What is the monthly budget for hosting, SMS and streaming?

**Blocking content**
5. Slogan and hashtag wording.
6. Her story, leadership record and approved promises.
7. Photos, logo permission and consent records.
8. Social handles, WhatsApp channel, team names and emergency contact.

**Can wait**
9. What does 10,000 count?
10. Rumour handling rule.
11. Streaming for the live hour, and which "Maybe" features return.
