ID 07 · Draft · v1 · Owner Engineering · 27 December 2026 · Inputs 02, S28

# API specification

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

Use same-origin JSON, UTF-8, strict Zod objects, no extra keys. Authoritative input union lives in the shared contracts module. Bound body to 8 KiB. Accept plain text, topic enums, UUID targets and idempotency keys. Do not accept caller roles outside local fixtures. Submit through the device session with an origin check and CSRF header. Cap issues and questions individually at three per ten minutes per device and votes at thirty per minute. Keep IP thresholds loose.

GET /api/health returns only liveness. GET /api/state returns season, switches, public projection and anti-forgery state. POST /api/action dispatches validated operations. Team operations require staff authentication and a role check each time. Distinguish 400 invalid input, 401 sign-in required, 403 denied, 404 unavailable, 409 conflict, 413 size, 429 wait and 503 temporarily unavailable. Never cache writes or private responses. See generated OpenAPI for field shapes.


Generate .generated/openapi.json with pnpm assets. The source of request types is src/schema.ts. Types and JSON Schema derive from Zod. Action is the discriminator. Writes with an effect carry a UUID key. Unlock, simulation and authentication instead use the existing signed, HTTP-only session. Send x-csrf from the state response. For protected hosted writes send a fresh Turnstile token as x-challenge. Optional usage counts require consent and use a closed event vocabulary. Keep response data out of analytics.

|Operation|Guard|Effect|
|---|---|---|
|unlock, simulate, feedback|Review environment, gate before the last two|Review cookie, private season override or comment|
|login, logout, fixture|Password and TOTP on hosted, fixture only on local loopback|Opaque session ID, 15 minute lifetime|
|submit|Enabled type, bounded topic and text|Pending issue, question or private invitation|
|vote|Published, non-private target|One reaction per device|
|count, interest|Explicit consent for counts or deliberate anonymous send|Unlinked insight|
|poll, rate|Play, poll in local mode|Unique response or integer rating|
|join|Local synthetic exercise only|Restricted contact and consent|
|review, publish, withdraw|Staff editorial|Change state plus audit|
|configure|Candidate or manager|Replace season and strict flags|

GET /api/state?team=1 also resolves a current staff identity before including role-specific results. GET without that query never queries staff. Empty or expired sessions must not grant rights. Known codes additionally include 415 for non-JSON. Payloads return ok on acknowledgement or a generic error. No arbitrary IDs, columns, arbitrary redirects or SQL expressions are accepted as filter syntax.


## Community extension

|Route or action|Authorisation and contract|Limit or result|
|---|---|---|
|GET /api/room|Site access, no account. Only active broadcast metadata, approved conversation and counts.|40 messages, seven days. Strong ETag and 304. Production edge TTL four seconds. Preview private.|
|chat|Anonymous signed device, CSRF, approved writes and hosted challenge. Body, question boolean, exact known reference or empty string.|1–360 characters, eight attempts per device per minute. Pending until review.|
|profile|Challenge on hosted, explicit age and consent booleans, one or more allowed fields. Server checks approvals.|Three saves per minute. No profile identifier on messages.|
|eraseProfile|CSRF and same signed device. Remains available during posting pause.|Deletes the associated profile only.|
|react|CSRF and device. Published message UUID and one of five allowed emoji.|30 per minute, one count per symbol, device and message.|
|POST /api/live|Site access, CSRF and origin. JSON under 36,000 bytes. Signed staff session and management role for controls. No-store.|Publish or watch session descriptions capped at 28,000 characters. 8 starts or joins per device per minute and 12 heartbeats per minute.|

Studio commands are start, beat, focus and stop. The guest command is watch. Local-only pending and answer exchange descriptions for the rehearsal. Server-side endpoints accept only the configured customer origin and WHIP/WHEP path pair. Duplicate starts return conflict. No ICE negotiation data, remote stream location or admin binding belongs in analytics, logs or cacheable responses. See [ADR 11](adr/11.md).

Covers F-04–06, F-11, D-12.
