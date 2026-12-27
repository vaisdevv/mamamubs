ID S28 · Draft · v1 · Owner Engineering · 27 December 2026 · Inputs P02, 09

# Roles, permissions and authentication

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

Staff identities are invite only. Require independently verified authenticator assurance and an active staff record. Management of ownership stays out of the web UI. See the permission matrix below.


|Principal|Public|Today / Inbox|People|Publish|Results|Switches / audit|
|---|---|---|---|---|---|---|
|Visitor|Read, anonymous writes|No|No|No|No|No|
|Supporter|As visitor plus gated self actions|No|No|No|No|No|
|Candidate|Yes|Yes|Yes|Yes|Yes|Yes|
|Manager|Yes|Yes|Yes|Yes|Yes|Yes|
|Publicity|Yes|Yes|No|Content|Aggregates|No|
|Mobilisation|Yes|No|Yes|No|No|No|
|Operator|Public only|No|No|No|No|No|

No role can export raw contacts, grant itself a role, modify audit history, publish a private message or remove ownership through this client. Enrol staff by verified UUID in the restricted database. Revoke the staff record first, end provider sessions, remove project access and check denial immediately. Require fresh MFA for any future export. Separate preview access never grants staff rights.


## Supabase session flow

The [Next.js Proxy](https://nextjs.org/docs/app/api-reference/file-conventions/proxy) calls the [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client) refresh path for staff. It skips public state loads and local fixtures. Route handlers require a signed 15-minute application cookie, a corresponding Redis binding, signed claims with the same account and session, unexpired AAL2, a current provider user and an active campaign.staff_user assignment. A refresh cannot extend the application expiry. Redis stores account and session IDs for this binding. Server-only token cookies are HttpOnly, Secure and SameSite Strict. All private responses use no-store. Sign-out removes the binding and clears cookies.

Use utils/supabase/server.ts with the request cookie store for server calls. The optional browser factory is for future public, explicitly permitted features only. No visitor page uses it. The strict CSP intentionally limits connections. Any browser data access would require a separate review of origin policy, grants and exposure. Never pass a staff refresh token to the browser helper. The trial application uses local PGlite roles even when public Supabase variables exist.


## Community controls

All visitors with site access can read the approved room and request playback. Writes need a signed device and CSRF proof. Chat and optional profile submission use the hosted challenge. Candidate, manager and publicity moderate. Candidate and manager alone control the live session. The current signed presenter session owns renewals and question selection. A second authorised manager may stop an active show. Staff scope and activity are checked on the server. Camera and microphone policy allows first-party use on /staff only.

Candidate, manager and mobilisation may see unexpired profile details. Only an authenticated application transaction with the matching profile proof can replace or erase that record. Only the profile flow sets this proof. Never use the display alias to decide ownership. The browser holds no private profile copy. Verify revocation, collection switches, expiry and data transfer permissions before launch.

Covers D-01–13.
