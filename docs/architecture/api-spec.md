ID 07 · Draft · v1 · Owner Engineering · 27 December 2026 · Inputs 02, S28

# API specification

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

Use same-origin JSON, UTF-8, strict Zod objects, no extra keys. Authoritative input union lives in the shared contracts module. Bound body to 8 KiB. Accept plain text, topic enums, UUID targets and idempotency keys. Do not accept caller roles outside local fixtures. Submit through the device session with an origin check and CSRF header. Cap issues and questions individually at three per ten minutes per device and votes at thirty per minute. Keep IP thresholds loose.

GET /api/health returns only liveness. GET /api/state returns season, switches, public projection and anti-forgery state. POST /api/action dispatches validated operations. Team operations require staff authentication and a role check each time. Distinguish 400 invalid input, 401 sign-in required, 403 denied, 404 unavailable, 409 conflict, 413 size, 429 wait and 503 temporarily unavailable. Never cache writes or private responses. See generated OpenAPI for field shapes.

Covers F-04–06, F-11, D-12.
