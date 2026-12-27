ID 10 · Draft · v1 · Owner Engineering · 27 December 2026 · Inputs 04, Q23, P09

# Capacity and performance plan

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

|Case|Demand|Pass condition|
|---|---|---|
|Q-CAP-1|10,000 active, interaction every 20 s|500 reads/s sustained|
|Q-CAP-2|Threefold burst for five minutes|1,500 reads/s|
|Q-CAP-3|100 writes/s steady, 300/s for 60 s|No lost accepted writes|
|Q-CAP-4|Steady then burst|Under 0.1% then under 1% errors|
|Q-CAP-5|Edge and writes separately|p95 under 300 and 800 ms respectively|

At 90% cache hits, 500 reads/s still means 50 origin reads/s. Track origin and edge separately. Measure pooled concurrency as write rate × mean transaction seconds. Bound by available connections and provision headroom before ramping. Confirm Vercel request, bandwidth and function quotas, Supabase pool and IOPS, Redis commands/s, Turnstile test mode, error ingest and generator egress. Keep automatic spend alerts. Never claim capacity from a local smoke.

In isolated staging only, baseline 500 for ten minutes, ramp to target over ten, hold thirty, then spike from 500 over one minute, recover within two. Test writes separately, soak 2,000 for four hours, reconcile IDs and watch memory. Stop on error, budget, permission or quota breach. See P09 and R47.


## Staging test reservation

[load/staging-10000.js](../../load/staging-10000.js) is a developer-only read workload. Require a separate disposable, publicly readable synthetic test alias starting with load-test-, distinct database, no contacts, no delivery and written test authorisation. Obtain provider permission, quotas, billing approval, monitored abort controls and sufficient generator capacity from multiple networks first. Never point this at the live or client preview origin. Read the explicit authorisation check in the script before supplying DISPOSABLE_ORIGIN and AUTHORISED_STAGING_TEST locally. Run with k6 run --no-usage-report load/staging-10000.js. Verify that responses are pages, not challenges. Stop on false successes.

At 20 seconds between reads, ten minutes ramp, thirty hold and two ramp down give approximately 1.08 million iterations, or 270 GB at a conservative 250 KB per iteration. Actual scripted requests fetch HTML only. At the $0.20/100,000 command rate, a separate one-command state request per iteration would add approximately $2.16 before any free allocation. The HTML-only script does not request state. Obtain the Vercel regional transfer and request quotes and compute overage as excess GB × regional price plus excess requests × per-request rate. Add load-generator hours, optional test service fees, monitoring and taxes. No fixed total or entitlement confirmed. Run separate provider-approved scripts for writes and soak after securing an isolated ingestion path. Do not infer 10,000-user support from this plan.

Covers Q-CAP-1–5.
