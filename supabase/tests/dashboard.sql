-- Run only against the disposable stack. Everything rolls back.
begin;
insert into auth.users(id,email_confirmed_at,is_anonymous) values
 ('00000000-0000-4000-8000-000000000001',now(),false),
 ('00000000-0000-4000-8000-000000000002',now(),false);
set local role anon;
do $$ begin
  if has_table_privilege('public.trips','select') or
     has_function_privilege('public.create_trip(text,text,date,date)','execute') then
    raise exception 'Anonymous access';
  end if;
end $$;
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';
do $$ begin
  perform public.create_trip('Test','Paris','2026-01-01','2026-01-01');
  begin
    perform public.create_trip('Orphan','','2026-01-01','2026-01-02');
    raise exception 'Bad destination accepted';
  exception when check_violation then null; end;
  begin
    perform public.create_trip('Invalid','Paris','2026-01-02','2026-01-01');
    raise exception 'Bad dates accepted';
  exception when check_violation then null; end;
  if (select count(*) from public.trips) <> 1 or
     (select count(*) from public.trip_members where role='host') <> 1 or
     (select count(*) from public.trip_destinations where is_primary) <> 1 then raise exception 'Creation failed'; end if;
end $$;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';
do $$ begin
  if exists(select from public.trips) or exists(select from public.trip_members)
    or exists(select from public.trip_destinations) or (select count(*) from public.profiles) <> 1
    or has_table_privilege('public.trip_members','insert') or has_table_privilege('public.trips','update')
    then raise exception 'Cross account access'; end if;
end $$;
reset role;
do $$ begin
 if (select count(*) from public.trips) <> 1 then raise exception 'Orphan trip'; end if;
end $$;
rollback;
