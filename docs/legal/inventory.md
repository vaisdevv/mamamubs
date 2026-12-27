ID L12 · Draft – needs qualified review · v1 · Owner Controller and counsel · 27 December 2026 · Inputs 09, 06

# Data inventory, retention and deletion schedule

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

Proposed maximums subject to approval. Include derived records and caches in deletion.

|Data and use|Access|Expiry and action|
|---|---|---|
|Signed device, abuse hash and retry key|Server|Expire within 30 days and remove links|
|Unpublished issue, visit, question and reply|Moderation|Review in 12 hours, erase declined text within 30 days|
|Approved public text and media|Public|Withdraw on request, review after polling|
|Phone, consent, task and support|People roles|Erase within 30 days after polling unless separate renewal, earlier on withdrawal where permitted|
|Anonymous totals and QR event|Results|Aggregate weekly, erase raw within 30 days|
|Preview feedback|Manager|Erase on review closure|
|Access log and audit metadata|Operator or manager by duty|Review at 90 days with counsel, preserve necessary incident evidence|

Controller schedules daily expiry, reconciles row counts and processor confirmations, records exceptions with expiry and signs O60. Reapply erasures after restore before access. Deletion automation and backup expiry need proof.

Covers F-04–06, D-07, D-12.
