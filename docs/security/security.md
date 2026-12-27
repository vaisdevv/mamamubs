ID 08 · Draft · v1 · Owner Engineering · 27 December 2026 · Inputs 04, S28, L12

# Security plan and threat model

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

Assets include the public identity, integrity of published claims, contact confidentiality, staff sessions, keys, backups and availability. Trust ends at each browser, authentication provider, edge, data store and integration. See the flow register below.


|Flow and threat|Defence|Check|
|---|---|---|
|Edge flood or shared address abuse|Static assets, liberal WAF, signed device and per-action limit, challenge, switches|Bounded k6 and rate-window cases|
|Cross-site form or session theft|Strict origin, same-site HttpOnly cookie, CSRF proof and expiry|Missing proof and wrong origin denied|
|Untrusted text to browser or SQL|Zod, bounded plain text, parameters, escaped rendering and CSP|Invalid fields rejected, inert round trip|
|Unwanted upload|No upload endpoint, local-only image conversion|Unexpected content type denied|
|Staff takeover and role abuse|Verified MFA, live role check, S28 and RLS|Each allowed and denied role, revocation|
|Contact extraction|Separate People access, no raw export, minimal logging|Check response fields and audit immutability|
|Poisoned state or duplicate|Conditional updates, unique keys and fail closed|Duplicate and private review cases|
|Leak through build or preview|Environment isolation, no sample production bundle, no-store|Build scan, anonymous preview denial|
|Compromised provider or contributor|Vault rotation, independent review, locked CI|R49 drill and supply-chain checks|

Set script source to self plus required Turnstile origin only, deny framing, objects, base changes and inline execution. Add no-sniff, restricted referrer and permissions, TLS-only HSTS. Rotate by issuing a replacement in the affected environment, updating server configuration, invalidating dependent sessions, verifying health and revoking the old value. For exposure revoke immediately. Keep audit immutable for runtime users.

Use [H](playbook-mapping.md) to plan verification, SETUP for dashboard controls and O53 for response. No ASVS or WCAG certification is implied.

Covers D-12, Q-CAP-1–5.
