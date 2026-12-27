ID 06 · Draft · v1 · Owner Engineering · 27 December 2026 · Inputs 02, L12

# Data model and data dictionary

Open decisions are tracked in [P07](../registers/questions.md). See the [index](../INDEX.md) for linked IDs.

~~~mermaid
erDiagram
 staff_user }o--|| role : holds
 supporter ||--o{ consent_record : grants
 supporter ||--o{ pledge : makes
 supporter ||--o{ rsvp : books
 event ||--o{ rsvp : receives
 issue ||--o{ issue_vote : receives
 question ||--o{ answer : receives
 question ||--o{ question_vote : receives
 promise ||--o{ promise_status_history : tracks
 quiz_version ||--o{ quiz_response : groups
 poll ||--o{ poll_vote : collects
 ambassador ||--o{ referral : credits
 post ||--o{ comment : receives
~~~

Use UUID keys, UTC creation, foreign keys and uniqueness per target and pseudonymous device. Restrict deletion of editorial evidence. Store no supporter key on anonymous submissions. Separate contact, publication, moderation and analytics domains. Audit actor and action only. Preserve source evidence outside public rows.

Use [migration definitions](../../supabase/migrations/) as the canonical field, index and constraint dictionary. Apply S28 to every table including dormant later entities. Default deny browser grants. L12 covers retention by purpose. R44 tracks ordered migrations. Test clean application, RLS and restore before release.

Covers F-01–14, D-01–13.
