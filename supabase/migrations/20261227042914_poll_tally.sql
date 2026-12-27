-- The server can read totals. Only successful inserts advance the counters.
alter table campaign.poll add column tally integer[] not null default array[0,0,0];
alter table campaign.poll_vote add constraint valid_choice check(choice between 0 and 2);
update campaign.poll p set tally = array(
  select (select count(*)::int from campaign.poll_vote v where v.poll_id=p.id and v.choice=i)
  from generate_series(0,2) i order by i
);
grant select(id,tally) on campaign.poll to mama_app;
create policy current_totals on campaign.poll for select to mama_app
  using (closes_at is null or closes_at>now());

-- No callable RPC. The trigger has a fixed target and never accepts an actor or SQL.
create function campaign.advance_tally() returns trigger
language plpgsql security definer set search_path = pg_catalog as $$
begin
  if tg_relid <> 'campaign.poll_vote'::regclass or tg_op <> 'INSERT' then
    raise exception 'Unexpected tally source';
  end if;
  update campaign.poll set tally[new.choice+1]=tally[new.choice+1]+1
    where id=new.poll_id and (closes_at is null or closes_at>now());
  if not found then raise exception 'Poll closed'; end if;
  return new;
end
$$;
revoke all on function campaign.advance_tally() from public, mama_app;
create trigger increment_poll after insert on campaign.poll_vote
  for each row execute function campaign.advance_tally();
