ID SETUP · Draft v1 · Owner Developer · 27 December 2026 · Inputs 08, 13, R49

# Developer-only setup

This guide is for the developer. The owner reports a Supabase project has been created. Its public client settings are in the original checkout’s ignored .env.local. No hosted connection, database state, ownership, region or role has been verified. Confirm whether this project is for review or production before using it. A private preview needs separate hosting, database, cache, authentication, bot protection and error monitoring. Keep real contacts out of it. Start with [R47](delivery/test-report.md) and [R50](delivery/readiness.md).

## 1. Rehearse locally

Install Git, Node 24.x from 24.13 onwards and pnpm 12.31.0. Use a clean checkout. Run pnpm install --frozen-lockfile --ignore-scripts, pnpm exec playwright install chromium, pnpm verify. No environment file is needed. Use pnpm start, then http://127.0.0.1:3000 and /staff. A local role button is a fixture. Restarting empties this in-memory database.

For a local private walkthrough, start another shell with APP_MODE set to preview and PREVIEW_CODE set through your local secret manager. Use a random value of at least 16 characters. Set PREVIEW_EXTRAS to true to see the sample event, quiz activities and kit. Keep SITE_ORIGIN and all provider variables absent. Run pnpm build then pnpm start. Use one private browser and one fresh browser to check the gate. Stop the server and clear the preview variables afterwards. Never tunnel or expose local mode. Playwright creates its own temporary codes and two servers.

## 2. Establish ownership and isolation

Record named owners and recovery holders in R49. Set a budget and regions before purchase. Create a private GitHub repository only after reviewing the local history. Keep the questionnaire off Git. Connect only a reviewed branch. Create a private review Vercel project and use its **Preview** environment for the review branch. Use a separate project and environment for production. A Vercel Production deployment refuses review mode, even in the review project. Prevent automatic promotion and disable unsolicited preview builds. Reserve a stable HTTPS preview alias for the review branch. Keep deployment protection on, arrange reviewer access and retain the app gate. See [Vercel protection](https://vercel.com/docs/deployment-protection).

Use the existing project for the one environment the owner designates. Create the other Supabase project separately. Keep distinct Upstash Redis databases, Turnstile widgets and Sentry projects for review and production. Never share users, database logins, cache, codes, DSNs or signing material between them. Messaging and streaming accounts are unnecessary for loopback rehearsal. A hosted broadcast needs its own approved Stream input. See [Community operations](operations/community.md). Set up an external uptime monitor only after the operator owns the endpoint. Configure these controls before the first invitation.

## 3. Account controls

Use named accounts with MFA, two recovery custodians and environment-specific vault entries. Enable GitHub organisation 2FA. In Settings → Rules → Rulesets protect the default branch, require pull requests, one independent approval, dismiss stale approvals, resolve conversations, require the verify status check and block force pushes and deletions. Enable Dependabot and secret scanning with push protection where licensed. [Branch controls](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches).

In Supabase Authentication disable signups, anonymous sign-in and unused providers. Require confirmed email, allow only exact redirect origins, enable authenticator enrolment and verification, limit JWT lifetime to 15 minutes and require aal2 in the application. Require account MFA separately for project members. Restrict SQL networking to trusted egress, enforce TLS, disable unused Data API exposure and enable point-in-time recovery meeting Q23. See [TOTP](https://supabase.com/docs/guides/auth/auth-mfa/totp) and [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).

In Vercel Firewall use managed protections, deny methods outside GET, HEAD and POST for the app, rate limit POST /api/action per IP with a loose threshold of 600 per minute, log first to check campus effects, then challenge excess. Enable Attack Challenge Mode only during an incident. Apply spend notifications from P09. No additional CDN. Review [WAF controls](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting).

## 4. Provision PostgreSQL and staff

Check that the selected database is empty of campaign tables and that mama_app is unused. If either exists, compare R44 and review the schema before any action. In a fresh Supabase project, confirm the approved region, enforce the settings above and use a secured administrator connection solely for migration. In [Connect](https://supabase.com/docs/guides/database/connecting-to-postgres) get a direct or session pool connection for migrations. Configure a local libpq service called mama_review_admin in a protected file with certificate verification and an external password store. Do not paste a password into commands or history. Check the selected project before executing anything. Repeat independently using a production service alias when authorised.

~~~sh
psql "service=mama_review_admin" -X -v ON_ERROR_STOP=1 -c "select current_database(),current_user"
psql "service=mama_review_admin" -X -v ON_ERROR_STOP=1 --single-transaction -f supabase/migrations/20261227035750_campaign.sql -f supabase/migrations/20261227042914_poll_tally.sql -f supabase/migrations/20261227044957_community.sql
~~~

This ordered set is for a new database and includes the only seed, role names and the pre-campaign settings row. No separate sample seed belongs on a hosted instance. Record all three checksums in R44. Do not rerun applied migrations, reset existing data or mix manual application with an unbaselined CLI migration history. Inspect all grants, disable unused default grants in the project and keep campaign outside exposed schemas. In the administrator psql session use these statements for a **new** runtime identity and its interactive password prompt.

~~~sql
create role mama_runtime login noinherit nosuperuser nocreatedb nocreaterole nobypassrls;
grant mama_app to mama_runtime;
\password mama_runtime
select count(*) from pg_class where relnamespace = 'campaign'::regnamespace and relkind='r' and relrowsecurity;
select season, flags from campaign.settings;
~~~

If using the Supabase SQL Editor instead of psql, inspect and execute the entire [campaign schema](../supabase/migrations/20261227035750_campaign.sql) then [poll tally](../supabase/migrations/20261227042914_poll_tally.sql) and [community](../supabase/migrations/20261227044957_community.sql) once, in that order, in the selected empty project. The interactive backslash commands in this guide require psql. Never enter a password in the SQL Editor history. Do not use both migration paths.

If the first two migrations have already been applied, verify their checksums in R44, take a backup, check that the existing submission constraints match and apply only the community migration inside a transaction. Review the new column and profile policies before running the new application. Re-save the intended season and switches in Publish to populate both cache entries.

Expect 35 RLS tables and pre-campaign with empty override settings. Confirm the runtime login can SET LOCAL ROLE mama_app within a transaction, cannot alter schema, cannot set any administrative role and cannot use unrelated project tables. The web server is the trusted issuer of SQL request identity. Never give its login to a browser. Validate transaction pooling, root certificate trust, query timeouts and RLS on the actual project.

Create named verified staff users via Authentication → Users. Before granting any role, complete TOTP enrolment for that account in a controlled Supabase onboarding client. Sign in, call [mfa.enroll](https://supabase.com/docs/reference/javascript/auth-mfa-enroll) with factorType totp, let that user scan the returned QR privately and verify one fresh authenticator code using mfa.challengeAndVerify. Sign out and retest. No secrets, QR images or recovery codes go in this repo. The website handles subsequent password and authenticator sign-ins. The initial enrolment UI is external and not supplied. Do not grant a role based on email, user metadata or display name.

Record named authorisation. In administrator psql bind the verified UUID with the interactive prompt below. Repeat with exactly one of candidate, manager, publicity or mobilisation according to S28. Operator accounts get no web role.

~~~sql
\prompt 'Verified Auth user UUID ' staff_id
insert into campaign.staff_user(id,role)
select id,'candidate' from auth.users where id=:'staff_id'::uuid and email_confirmed_at is not null;
~~~

Require exactly one insert. For removal set active false for the exact UUID, revoke provider sessions and remove dashboard and vault permissions. Test fresh and existing requests. No shared staff login.

## 5. Configure providers and variables

Leave Vercel system variables enabled. The asset builder, final release check and request handlers use the same deployment mode. Leave APP_MODE unset on Vercel or match the environment exactly. Keep PREVIEW_CODE, enabled PREVIEW_EXTRAS and enabled LOCAL_CONTACT_DEMO out of Production. A conflict aborts asset generation before Next.js starts.

When required service settings are missing in Vercel Production, the pre-campaign site serves bundled public content only. SITE_ORIGIN takes precedence. Without it, only the Vercel project production host and the deployment host are accepted. Pages are marked noindex and no-store. No local roles, demo database, session cookies, staff data, messages or writes are available. Preview still requires the private gate and its own providers. A provider outage or invalid credentials on a fully configured deployment do not switch to local storage.

Check the homepage and /api/state alongside /api/health. A publicOnly response means the public site is available with connected features paused. Supply the missing settings listed by the build and redeploy. Verify the configured domain and staff and submission controls separately before enabling them.

Use Vercel Settings → Environment Variables, explicitly scoped to the right project and branch. Only the Supabase URL and publishable key use NEXT_PUBLIC. Those values are public configuration. Never put a privileged key there. Client-visible challenge site keys are returned by the server. Set build-time and runtime environments consistently and redeploy after changes.

|Name|Value and source|
|---|---|
|APP_MODE|Defaults to the Vercel Production or Preview target. For explicit settings use production or preview respectively. Use local only on loopback.|
|SITE_ORIGIN|Exact stable HTTPS alias including scheme with no path or trailing slash. Other hosts are denied.|
|SESSION_SECRET|Fresh high-entropy server signing material from the environment vault, at least 32 characters. Rotation invalidates cookies.|
|PREVIEW_CODE|Review only. Random shared secret of 16–128 characters. Use a separate private channel, rotate after review. Remove entirely in production.|
|PREVIEW_EXTRAS|Optional true only in review, otherwise false. Enables selected demonstrations before settings are customised.|
|NEXT_PUBLIC_SUPABASE_URL|Project Settings → API, project HTTPS URL.|
|NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY|Project API Keys → publishable key. Never a service or secret key.|
|DATABASE_URL|Connect → Transaction pooler. Substitute the dedicated mama_runtime login with its project suffix and encoded password. Use the given host and port. No query string. TLS verification is enabled in the adapter.|
|UPSTASH_REDIS_REST_URL|Upstash database Details → REST HTTPS endpoint. Use a dedicated regional cache near compute.|
|UPSTASH_REDIS_REST_TOKEN|REST read/write token of that same database. Store privately. Verify transactions and Lua are permitted.|
|TURNSTILE_SITE_KEY|[Turnstile widget](https://developers.cloudflare.com/turnstile/get-started/) public site key, managed mode. Allow only this host.|
|TURNSTILE_SECRET_KEY|Widget secret for server [Siteverify](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/). Check both token and hostname.|
|SENTRY_DSN|[Sentry Node project](https://docs.sentry.io/platforms/javascript/guides/node/) → Client Keys. Enable inbound scrubbing. Disable body and personal data capture. Route error spikes to the operator.|
|ALLOW_SUBMISSIONS|false until moderation staffing, approved notice and data obligations are resolved. True only with reviewed permission for anonymous writes or an authorised fictional review exercise. Feedback is a separate review-only action.|
|ALLOW_CAMPAIGN|false for public launch. Set true only after written clearance for subsequent seasons.|
|LOCAL_CONTACT_DEMO|false or absent on all deployments. Local-only test accepts fictional Sample names and reserved +1 202 555 01xx numbers. This does not enable any chat profile collection.|
|ROOM_CONSENT_VERSION|Leave blank. After qualified review, use the approved notice identifier of 2–40 letters, digits, dots or hyphens.|
|ROOM_REGISTRATION_APPROVED|Keep false until the responsible controller records registration and approval. All profile fields stay optional. Hosted profiles require both approvals and ALLOW_SUBMISSIONS, and never run in review.|
|STREAM_WHIP_URL|Server secret from Cloudflare Stream → Live Inputs → Broadcast → WebRTC publish URL. Use only the exact endpoint for the approved input.|
|STREAM_WHEP_URL|Server-side playback URL from the same input’s Playback → WebRTC tab. No provider URL is returned to viewers. Enable Live in Publish only after approval. See [the studio runbook](operations/community.md).|

## 6. Build, inspect and release the review branch

Select Next.js, Node 24, repository root, pnpm install --frozen-lockfile --ignore-scripts and pnpm build. Leave the framework output directory automatic. Check the lockfile is used. No remote services are called during rendering. CI requires the full Git history to check source and patch patterns. A Vercel source snapshot relies on that separate protected CI run for history. Attach the pre-authorised alias, verify TLS and access protection, then run the checks below before sharing anything.

- Open /api/health. Expect only ok true. Check the monitor can get through deployment protection without exposing any bypass URL. Prefer protected monitor credentials in its vault. Confirm a real human receives a drill alert.
- In a fresh browser request /agenda and /staff. Both must show the code gate with noindex and no-store. Confirm no team, feedback, post or issue rows appear in /api/state. Unlock with the separate code. Check the banner and switch between four seasons at 360 px.
- Send fictional feedback on Agenda and confirm page, comment and season in the candidate Inbox. A separate browser should retain its own season. Confirm no role buttons, phone entry or local simulation endpoint is available on hosting.
- Sign in as each invited role with MFA. Test S28 denials, audit and sign-out. If rehearsal submissions are authorised, submit fictional text, publish one approved answer, withdraw it and verify removal in another browser. Confirm private text is never visible. Check an unapproved origin is denied and provider failures stay generic.
- Rehearse rollback to the previous compatible deployment per 13 and database restore per O36. Maintain a fresh encrypted backup, private copies of processor records and contact rota.
- Only the developer supplies a review link using [REVIEW](delivery/client-review-guide.md). After review export decisions without personal data, purge feedback as agreed, rotate the code and close access.

## 7. Production is a separate decision

Require R50 in full. Obtain written permission before even an information-only launch. Replace the draft privacy page after controller review. Check L16. Enter approved structured content only in content/approved.json using the strict fields in src/server/editorial.ts. Each entry requires an approval reference, UTC expiry and a separate recorded decision. Never put actual consent documents there. Default empty values hide unavailable features. Verify every season with approved data on staging. Official details, public contact capture and moderation staffing cannot be assumed.

Run pnpm verify and an APP_MODE=production build in a clean checkout without review variables. Create an independent release with distinct settings and fresh data. Check there is no review banner, bypass, sample UI, indexing restriction on public pages or campaign activity before approval. Confirm origin, headers, MFA, liveness, the anonymous site and the actual domain before printing a QR code. Keep ownership, registrar MFA, domain lock, recovery, automatic renewal, approved DNS and any future SPF, DKIM and DMARC under named control. Do not use the proposed domain until confirmed.

Daily maintenance must cover L12 expiry, abuse hashes, receipts, human moderation and provider reconciliation. A Redis outage or a committed write followed by cache failure requires a scoped operator check. Verify the database record before retrying. Re-saving the authorised site settings republishes a fresh projection. No background purge worker is installed.

Covers 04, 06–09, 13–15 and R50.
