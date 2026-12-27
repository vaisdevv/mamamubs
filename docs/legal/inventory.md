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


## Community extension · needs qualified review

- Optional private profile fields include name, course, faculty, year, residence, phone, email and chosen interest. Record explicit adult confirmation and permission through the submission gate. Store the consent version and creation time. Access ends in 30 days. Require the scheduled purge and independent withdrawal process in COMMUNITY before activation. Screenshots, staff copying and retained backups require control.
- Each chat post has a rotating daily alias and optional reference. Moderators view pending text. Only approved text appears in the shared seven-day feed. Enforce the existing RLS and moderation retention schedule on source rows. Reaction deduplication is pseudonymous. Reaction state expires after a seven-day inactivity period.
- WebRTC network descriptions can contain personal network metadata. Keep them transient. The streaming provider processes playback and publication. Assess its regions, agreements, cost, retention and secondary recording settings. Operators must announce recording, obtain permission, control local clip storage and arrange captions and erasure. No automatic server-side archive.
- Cache Storage is limited to the offline document and artwork. Separate tab state remembers guest entry. Dashboard pages, chat data and profile responses are never persisted by the worker.

Covers F-04–06, D-07, D-12.
