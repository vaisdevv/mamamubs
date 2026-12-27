-- One moderation workflow for campus reports, questions and conversation.
alter table campaign.submission drop constraint submission_kind_check,
  drop constraint submission_body_check,
  add column alias text,
  add column reference text,
  add constraint submission_kind_check check(kind in ('issue','question','visit','comment','chat')),
  add constraint submission_body_check check(
    (kind='chat' and length(body) between 1 and 360 and not private
     and alias is not null and alias ~ '^[A-Z0-9]{6}$' and length(coalesce(reference,'')) <= 160)
    or (kind<>'chat' and length(body) between 3 and 500 and alias is null and reference is null)
  );
create index latest_chat on campaign.submission(created_at desc,id)
  where kind='chat' and state='published' and not private;

-- Never store a profile key on a submission. The per-purpose device proof is
-- supplied by the trusted application within this transaction only.
create table campaign.room_profile(
  device_key text primary key,
  details jsonb not null check(jsonb_typeof(details)='object' and octet_length(details::text)<=2048),
  consent_version text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now()+interval '30 days')
);
create index profile_expiry on campaign.room_profile(expires_at);
alter table campaign.room_profile enable row level security;
revoke all on campaign.room_profile from public;
grant select,insert,delete on campaign.room_profile to mama_app;
create policy profile_write on campaign.room_profile for insert to mama_app
 with check (device_key=nullif(current_setting('app.profile',true),'') and expires_at<=now()+interval '30 days');
create policy profile_read on campaign.room_profile for select to mama_app using(
 (expires_at>now() and campaign.team_role() in ('candidate','manager','mobilisation'))
 or device_key=nullif(current_setting('app.profile',true),''));
create policy profile_erase on campaign.room_profile for delete to mama_app using(
 device_key=nullif(current_setting('app.profile',true),''));
