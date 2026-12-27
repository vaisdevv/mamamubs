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


## Physical layout

The shared submission table models issue, question, visit_request and comment with a kind discriminator. Reaction represents issue_vote and question_vote. Answer text belongs to the moderated submission. Receipt keys protect retries. Archive a separate answer and status history before enabling multi-answer threads. Dormant tables default to no runtime grants. The schema below follows the migration. Each non-singleton business row has a UUID and creation time unless keyed by role. Use L12 per data class.

- **role** — `name text primary key`
- **staff_user** — `id uuid primary key, role text not null references role(name), active boolean not null default true`
- **settings** — `singleton boolean primary key default true check(singleton), season text not null default 'pre-campaign' check(season in ('pre-campaign','campaign','polling-week','after')), flags jsonb not null default '{}'`
- **submission** — `kind text not null check(kind in ('issue','question','visit','comment')), topic text not null, body text not null check(length(body) between 3 and 500), private boolean not null, state text not null default 'pending' check(state in ('pending','published','declined')), answer text, check(not (private and state='published')),check(kind<>'visit' or private)`
- **reaction** — `target uuid not null references submission, device text not null, unique(target,device)`
- **post** — `title text not null, body text not null, category text not null default 'journal', season text not null, published boolean default true`
- **feedback** — `page text not null, season text not null, comment text not null`
- **analytics_event** — `event text not null, source text not null`
- **supporter** — `name text not null, phone text not null unique check(phone ~ '^[+][1-9][0-9]{7,14}$'), verified_at timestamptz, volunteer boolean default false`
- **consent_record** — `supporter_id uuid not null references supporter, purpose text not null, version text not null, withdrawn_at timestamptz`
- **audit_log** — `actor uuid not null references staff_user, action text not null, target uuid`
- **receipt** — `device text not null, action text not null`
- **promise** — `title text not null, audience text[], method text, payer text, cost text, timeline text, evidence text`
- **promise_status_history** — `promise_id uuid not null references promise, semester text not null, status text not null check(status in ('Promised','In progress','Delivered')), evidence text`
- **quiz_version** — `prompts jsonb not null, answer_key jsonb, approved_at timestamptz`
- **quiz_response** — `topic text not null, version_id uuid references quiz_version`
- **poll** — `prompt text not null, choices jsonb not null, closes_at timestamptz`
- **poll_vote** — `poll_id uuid not null references poll, choice int not null, device text not null, unique(poll_id,device)`
- **rating** — `location text not null, score int not null check(score between 1 and 5), device text not null, unique(location,device)`
- **event** — `title text not null, place text not null, starts_at timestamptz not null, evidence text`
- **rsvp** — `event_id uuid not null references event, supporter_id uuid not null references supporter, unique(event_id,supporter_id)`
- **ambassador** — `supporter_id uuid unique not null references supporter, code text unique not null`
- **referral** — `ambassador_id uuid not null references ambassador, device text not null, unique(ambassador_id,device)`
- **qr_source** — `code text not null unique, location text not null`
- **task** — `supporter_id uuid references supporter, description text not null, completed_at timestamptz`
- **endorsement** — `consent_id uuid not null references consent_record, body text not null, revoked_at timestamptz`
- **media_asset** — `object_key text unique not null, consent_id uuid references consent_record, alt text not null`
- **opportunity** — `title text not null, evidence text not null, closes_at timestamptz`
- **pledge** — `supporter_id uuid not null unique references supporter, consent_id uuid not null references consent_record`
- **vote_self_report** — `supporter_id uuid not null unique references supporter`
- **moderation_action** — `item uuid not null references submission, actor uuid not null references staff_user, decision text not null`
- **alert** — `category text not null, resolved_at timestamptz`
- **merch_request** — `supporter_id uuid references supporter, item text not null`
- **broadcast** — `purpose text not null, body text not null, approved_by uuid references staff_user, sent_at timestamptz`


The second migration adds poll.tally, three integer counters in topic order. The trigger accepts inserts on poll_vote only and runs with a fixed catalog search path. It has no direct application execute grant. The application can read only the ID and aggregate of an open poll. The interest poll is separate from any electoral activity.

Covers F-01–14, D-01–13.
