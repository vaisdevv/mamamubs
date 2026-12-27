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

Covers Q-CAP-1–5.
