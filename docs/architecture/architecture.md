ID 04 · Draft · v1 · Owner Engineering · 27 December 2026 · Inputs 02, 05, 07

# System architecture

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

~~~mermaid
flowchart LR
 Phone --> Edge[Vercel WAF and cache] --> Site[Next public shell]
 Phone --> API[Route handlers]
 Staff --> API --> Auth[Supabase MFA]
 API --> Gate[Zod origin device and policy]
 Gate --> Redis[Upstash limits and public snapshots]
 Gate --> DB[Postgres RLS]
 Gate --> Bot[Turnstile]
 API --> Monitor[Redacted errors]
~~~

|Surface|Read and cache rule|Failure|
|---|---|---|
|Public hubs and quiz|Static HTML and versioned assets, CDN eligible|Keep last shell|
|Published feed|Sanitised projection in cache, no database on visitor reads|Empty dynamic slots and explicit refresh|
|Device and write routes|No store|Retain draft, retry with same key|
|Staff, preview, feedback|Private no store, authorise each action|Require re-entry|
|Health|No store, liveness only|Operator checks dependencies separately|

Write flow goes through limits and policy before a transaction. Never project private, pending or staff data. Invalidate on decision. Keep sensitive writes closed during service failure. Public reading remains independent. Bound work with timeouts, pooled connections and result limits. Use 10 to size and O52 to detect saturation.

Covers Q-CAP-1–5, F-01–14, D-12.
