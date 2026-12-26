create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null check (length(btrim(display_name)) between 1 and 60),
  avatar_path text
);

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 100),
  start_date date not null,
  end_date date not null,
  timezone text not null default 'UTC',
  cover_path text,
  status text not null default 'active' check (status in ('active','completed')),
  check (start_date <= end_date and start_date >= date '0001-01-01' and end_date <= date '9999-12-31')
);
create table public.trip_destinations (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips on delete cascade,
  label text not null check (length(btrim(label)) between 1 and 120),
  country text,
  provider_place_id text,
  is_primary boolean not null
);
create unique index one_primary on public.trip_destinations(trip_id) where is_primary;
create index destination_trip on public.trip_destinations(trip_id);
create table public.trip_members (
  trip_id uuid references public.trips on delete cascade,
  user_id uuid references auth.users,
  role text not null check (role in ('host','buddy')),
  primary key (trip_id,user_id)
);
create unique index one_host on public.trip_members(trip_id) where role = 'host';
create index memberships_by_user on public.trip_members(user_id,trip_id);

alter table public.profiles enable row level security;
alter table public.trips enable row level security;
alter table public.trip_destinations enable row level security;
alter table public.trip_members enable row level security;

revoke all on public.profiles, public.trips, public.trip_destinations, public.trip_members from public, anon, authenticated;
grant select on public.profiles, public.trips, public.trip_destinations, public.trip_members to authenticated;
grant update(display_name) on public.profiles to authenticated;
create policy own_profile on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy rename_self on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy own_memberships on public.trip_members for select to authenticated using (user_id = (select auth.uid()));
create policy member_trips on public.trips for select to authenticated using (
  id in (select m.trip_id from public.trip_members m where m.user_id = (select auth.uid()))
);
create policy member_destinations on public.trip_destinations for select to authenticated using (
  trip_id in (select m.trip_id from public.trip_members m where m.user_id = (select auth.uid()))
);

create function public.init_profile() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id,display_name) values (new.id,
    left(coalesce(nullif(btrim(new.raw_user_meta_data->>'display_name'),''),
                  nullif(btrim(new.raw_user_meta_data->>'full_name'),''),'Traveler'),60));
  return new;
end;
$$;
revoke all on function public.init_profile() from public, anon, authenticated;
create trigger on_signup after insert on auth.users for each row execute function public.init_profile();
insert into public.profiles(id,display_name) select id,'Traveler' from auth.users on conflict do nothing;

create function public.create_trip(p_name text, p_destination text, p_start date, p_end date)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  creator uuid := auth.uid();
  created uuid;
begin
  if creator is null or not exists (
    select 1 from auth.users where id = creator and email_confirmed_at is not null and not is_anonymous
  ) then raise exception 'Confirmed account required'; end if;
  insert into public.trips(name,start_date,end_date) values (btrim(p_name),p_start,p_end) returning id into created;
  insert into public.trip_members values (created,creator,'host');
  insert into public.trip_destinations(trip_id,label,is_primary) values (created,btrim(p_destination),true);
  return created;
end;
$$;
revoke all on function public.create_trip(text,text,date,date) from public, anon, authenticated;
grant execute on function public.create_trip(text,text,date,date) to authenticated;
