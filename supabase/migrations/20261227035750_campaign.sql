-- Private schema, runtime membership provisioned separately. No web grants.
create role mama_app nologin nosuperuser nobypassrls;
create schema campaign;
revoke all on schema campaign from public;
grant usage on schema campaign to mama_app;
set search_path = campaign, pg_catalog;

create table role (
  name text primary key,
  created_at timestamptz not null default now()
);
alter table role enable row level security;
revoke all on role from public;

create table staff_user (
  id uuid primary key,
  role text not null references role(name),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table staff_user enable row level security;
revoke all on staff_user from public;

create table settings (
  singleton boolean primary key default true check(singleton),
  season text not null default 'pre-campaign' check(season in ('pre-campaign','campaign','polling-week','after')),
  flags jsonb not null default '{}',
  created_at timestamptz not null default now()
);
alter table settings enable row level security;
revoke all on settings from public;

create table submission (
  id uuid primary key default gen_random_uuid(),
  kind text not null check(kind in ('issue','question','visit','comment')),
  topic text not null,
  body text not null check(length(body) between 3 and 500),
  private boolean not null,
  state text not null default 'pending' check(state in ('pending','published','declined')),
  answer text,
  check(not (private and state='published')),check(kind<>'visit' or private),
  created_at timestamptz not null default now()
);
alter table submission enable row level security;
revoke all on submission from public;

create table reaction (
  id uuid primary key default gen_random_uuid(),
  target uuid not null references submission,
  device text not null,
  unique(target,device),
  created_at timestamptz not null default now()
);
alter table reaction enable row level security;
revoke all on reaction from public;

create table post (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  category text not null default 'journal',
  season text not null,
  published boolean default true,
  created_at timestamptz not null default now()
);
alter table post enable row level security;
revoke all on post from public;

create table feedback (
  id uuid primary key default gen_random_uuid(),
  page text not null,
  season text not null,
  comment text not null,
  created_at timestamptz not null default now()
);
alter table feedback enable row level security;
revoke all on feedback from public;

create table analytics_event (
  id uuid primary key default gen_random_uuid(),
  event text not null,
  source text not null,
  created_at timestamptz not null default now()
);
alter table analytics_event enable row level security;
revoke all on analytics_event from public;

create table supporter (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null unique check(phone ~ '^[+][1-9][0-9]{7,14}$'),
  verified_at timestamptz,
  volunteer boolean default false,
  created_at timestamptz not null default now()
);
alter table supporter enable row level security;
revoke all on supporter from public;

create table consent_record (
  id uuid primary key default gen_random_uuid(),
  supporter_id uuid not null references supporter,
  purpose text not null,
  version text not null,
  withdrawn_at timestamptz,
  created_at timestamptz not null default now()
);
alter table consent_record enable row level security;
revoke all on consent_record from public;

create table audit_log (
  id uuid primary key default gen_random_uuid(),
  actor uuid not null references staff_user,
  action text not null,
  target uuid,
  created_at timestamptz not null default now()
);
alter table audit_log enable row level security;
revoke all on audit_log from public;

create table receipt (
  id uuid primary key default gen_random_uuid(),
  device text not null,
  action text not null,
  created_at timestamptz not null default now()
);
alter table receipt enable row level security;
revoke all on receipt from public;

create table promise (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  audience text[],
  method text,
  payer text,
  cost text,
  timeline text,
  evidence text,
  created_at timestamptz not null default now()
);
alter table promise enable row level security;
revoke all on promise from public;

create table promise_status_history (
  id uuid primary key default gen_random_uuid(),
  promise_id uuid not null references promise,
  semester text not null,
  status text not null check(status in ('Promised','In progress','Delivered')),
  evidence text,
  created_at timestamptz not null default now()
);
alter table promise_status_history enable row level security;
revoke all on promise_status_history from public;

create table quiz_version (
  id uuid primary key default gen_random_uuid(),
  prompts jsonb not null,
  answer_key jsonb,
  approved_at timestamptz,
  created_at timestamptz not null default now()
);
alter table quiz_version enable row level security;
revoke all on quiz_version from public;

create table quiz_response (
  id uuid primary key default gen_random_uuid(),
  topic text not null,
  version_id uuid references quiz_version,
  created_at timestamptz not null default now()
);
alter table quiz_response enable row level security;
revoke all on quiz_response from public;

create table poll (
  id uuid primary key default gen_random_uuid(),
  prompt text not null,
  choices jsonb not null,
  closes_at timestamptz,
  created_at timestamptz not null default now()
);
alter table poll enable row level security;
revoke all on poll from public;

create table poll_vote (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references poll,
  choice int not null,
  device text not null,
  unique(poll_id,device),
  created_at timestamptz not null default now()
);
alter table poll_vote enable row level security;
revoke all on poll_vote from public;

create table rating (
  id uuid primary key default gen_random_uuid(),
  location text not null,
  score int not null check(score between 1 and 5),
  device text not null,
  unique(location,device),
  created_at timestamptz not null default now()
);
alter table rating enable row level security;
revoke all on rating from public;

create table event (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  place text not null,
  starts_at timestamptz not null,
  evidence text,
  created_at timestamptz not null default now()
);
alter table event enable row level security;
revoke all on event from public;

create table rsvp (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references event,
  supporter_id uuid not null references supporter,
  unique(event_id,supporter_id),
  created_at timestamptz not null default now()
);
alter table rsvp enable row level security;
revoke all on rsvp from public;

create table ambassador (
  id uuid primary key default gen_random_uuid(),
  supporter_id uuid unique not null references supporter,
  code text unique not null,
  created_at timestamptz not null default now()
);
alter table ambassador enable row level security;
revoke all on ambassador from public;

create table referral (
  id uuid primary key default gen_random_uuid(),
  ambassador_id uuid not null references ambassador,
  device text not null,
  unique(ambassador_id,device),
  created_at timestamptz not null default now()
);
alter table referral enable row level security;
revoke all on referral from public;

create table qr_source (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  location text not null,
  created_at timestamptz not null default now()
);
alter table qr_source enable row level security;
revoke all on qr_source from public;

create table task (
  id uuid primary key default gen_random_uuid(),
  supporter_id uuid references supporter,
  description text not null,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);
alter table task enable row level security;
revoke all on task from public;

create table endorsement (
  id uuid primary key default gen_random_uuid(),
  consent_id uuid not null references consent_record,
  body text not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
alter table endorsement enable row level security;
revoke all on endorsement from public;

create table media_asset (
  id uuid primary key default gen_random_uuid(),
  object_key text unique not null,
  consent_id uuid references consent_record,
  alt text not null,
  created_at timestamptz not null default now()
);
alter table media_asset enable row level security;
revoke all on media_asset from public;

create table opportunity (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  evidence text not null,
  closes_at timestamptz,
  created_at timestamptz not null default now()
);
alter table opportunity enable row level security;
revoke all on opportunity from public;

create table pledge (
  id uuid primary key default gen_random_uuid(),
  supporter_id uuid not null unique references supporter,
  consent_id uuid not null references consent_record,
  created_at timestamptz not null default now()
);
alter table pledge enable row level security;
revoke all on pledge from public;

create table vote_self_report (
  id uuid primary key default gen_random_uuid(),
  supporter_id uuid not null unique references supporter,
  created_at timestamptz not null default now()
);
alter table vote_self_report enable row level security;
revoke all on vote_self_report from public;

create table moderation_action (
  id uuid primary key default gen_random_uuid(),
  item uuid not null references submission,
  actor uuid not null references staff_user,
  decision text not null,
  created_at timestamptz not null default now()
);
alter table moderation_action enable row level security;
revoke all on moderation_action from public;

create table alert (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);
alter table alert enable row level security;
revoke all on alert from public;

create table merch_request (
  id uuid primary key default gen_random_uuid(),
  supporter_id uuid references supporter,
  item text not null,
  created_at timestamptz not null default now()
);
alter table merch_request enable row level security;
revoke all on merch_request from public;

create table broadcast (
  id uuid primary key default gen_random_uuid(),
  purpose text not null,
  body text not null,
  approved_by uuid references staff_user,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);
alter table broadcast enable row level security;
revoke all on broadcast from public;

insert into role(name) values ('candidate'),('manager'),('publicity'),('mobilisation'),('operator');
insert into settings default values;
create index queue_idx on submission (state,created_at desc);
create index recent_post_idx on post (season,created_at desc);
create index ledger_idx on audit_log (created_at desc);
create index receipt_age on receipt (created_at);
create index events_by_source on analytics_event(source,event);

-- Server sets the verified actor on a transaction only. Role never comes from user metadata.
create function actor() returns uuid language sql stable security invoker set search_path = pg_catalog as $$
 select case when current_setting('app.assurance',true)='aal2'
 then nullif(current_setting('app.actor',true),'')::uuid end
$$;
create function team_role() returns text language sql stable security invoker set search_path = pg_catalog as $$
 select role from campaign.staff_user where id=campaign.actor() and active
$$;
revoke all on function actor(), team_role() from public;
grant execute on function actor(), team_role() to mama_app;
grant select on staff_user, settings, post, submission, reaction, analytics_event, feedback, audit_log, quiz_response, rating, poll_vote, supporter to mama_app;
grant insert on submission, reaction, analytics_event, feedback, receipt, audit_log, moderation_action, post, quiz_response, rating, poll_vote to mama_app;
grant update(state,answer) on submission to mama_app;
grant update(season,flags) on settings to mama_app;
grant update(published) on post to mama_app;

create policy own_staff on staff_user for select to mama_app using(id=actor() and active);
create policy public_settings on settings for select to mama_app using(true);
create policy switch on settings for update to mama_app using(team_role() in ('candidate','manager'));
create policy read_queue on submission for select to mama_app using(
  (state='published' and not private) or team_role() in ('candidate','manager','publicity'));
create policy submit on submission for insert to mama_app with check(state='pending' and answer is null);
create policy decide on submission for update to mama_app using(team_role() in ('candidate','manager','publicity'))
 with check(team_role() in ('candidate','manager','publicity'));
create policy read_post on post for select to mama_app using(published or team_role() in ('candidate','manager','publicity'));
create policy add_post on post for insert to mama_app with check(team_role() in ('candidate','manager','publicity'));
create policy hide_post on post for update to mama_app using(team_role() in ('candidate','manager','publicity'));
create policy view_people on supporter for select to mama_app using(team_role() in ('candidate','manager','mobilisation'));
create policy read_reactions on reaction for select to mama_app using(true);
create policy add_reaction on reaction for insert to mama_app with check(exists(select 1 from submission s where s.id=target and state='published' and not private));
create policy put_receipt on receipt for insert to mama_app with check(true);
create policy write_audit on audit_log for insert to mama_app with check(actor=campaign.actor() and team_role() in ('candidate','manager','publicity','mobilisation'));
create policy read_audit on audit_log for select to mama_app using(team_role() in ('candidate','manager'));
create policy decide_log on moderation_action for insert to mama_app with check(actor=campaign.actor() and team_role() in ('candidate','manager','publicity'));
create policy send_review on feedback for insert to mama_app with check(true);
create policy read_review on feedback for select to mama_app using(team_role() in ('candidate','manager'));
create policy add_analytics_event on analytics_event for insert to mama_app with check(true);
create policy read_analytics_event on analytics_event for select to mama_app using(team_role() in ('candidate','manager','publicity'));
create policy add_quiz_response on quiz_response for insert to mama_app with check(true);
create policy read_quiz_response on quiz_response for select to mama_app using(team_role() in ('candidate','manager','publicity'));
create policy add_rating on rating for insert to mama_app with check(true);
create policy read_rating on rating for select to mama_app using(team_role() in ('candidate','manager','publicity'));
create policy add_poll_vote on poll_vote for insert to mama_app with check(true);
create policy read_poll_vote on poll_vote for select to mama_app using(team_role() in ('candidate','manager','publicity'));
reset search_path;
