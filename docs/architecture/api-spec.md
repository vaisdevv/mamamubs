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

Covers F-04–06, F-11, D-12.
