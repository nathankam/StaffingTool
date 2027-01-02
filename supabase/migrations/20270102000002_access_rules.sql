-- Who may READ which rows (row level security, RLS).
--
--   Account Lead      their own projects, with everything in them, and the people booked on them
--                     with their skills and levels, but never anyone's time off
--   Staffing Manager  everything
--   Leadership        everything
--
-- Nobody may WRITE here. Every change goes through a Python function, which checks
-- the role and our rules, and uses a connection that RLS doesn't apply to.


-- ---------------------------------------------------------------------------
-- 1. Start from "nobody can do anything", then allow logged-in users to read
-- ---------------------------------------------------------------------------

-- Supabase has two built-in roles: "anon" (not logged in) and "authenticated" (logged in).
revoke all on all tables in schema public from anon, authenticated;
grant select on all tables in schema public to authenticated;

-- With RLS on and no policy, a table shows no rows at all.
alter table people           enable row level security;
alter table skills           enable row level security;
alter table person_skills    enable row level security;
alter table time_off         enable row level security;
alter table users            enable row level security;
alter table projects         enable row level security;
alter table messages         enable row level security;
alter table requests         enable row level security;
alter table request_versions enable row level security;
alter table bookings         enable row level security;


-- ---------------------------------------------------------------------------
-- 2. One question used by most rules: does this user see everything?
-- ---------------------------------------------------------------------------

-- "security definer" makes the function read the users table without RLS. Otherwise the
-- rule on users would call this function, which would read users, which would call the rule...
-- It lives in a private schema, so it can't be called through Supabase's web API.
create schema private;
grant usage on schema private to authenticated;

create function private.sees_everything() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and role in ('staffing_manager', 'leadership')
  );
$$;

revoke all on function private.sees_everything() from public;
grant execute on function private.sees_everything() to authenticated;


-- ---------------------------------------------------------------------------
-- 3. The rules. auth.uid() is the id of the logged-in user.
--    "(select ...)" around a function makes Postgres run it once, not once per row.
-- ---------------------------------------------------------------------------

create policy "own profile, or everything" on users
  for select to authenticated
  using (id = (select auth.uid()) or (select private.sees_everything()));

create policy "own projects, or everything" on projects
  for select to authenticated
  using (account_lead_id = (select auth.uid()) or (select private.sees_everything()));

-- The next four follow the project. The inner select obeys RLS too, so
-- "the project exists" means "this user can see the project".
create policy "if the project is visible" on messages
  for select to authenticated
  using (exists (select 1 from projects where projects.id = messages.project_id));

create policy "if the project is visible" on requests
  for select to authenticated
  using (exists (select 1 from projects where projects.id = requests.project_id));

create policy "if the request is visible" on request_versions
  for select to authenticated
  using (exists (select 1 from requests where requests.id = request_versions.request_id));

create policy "if the request version is visible" on bookings
  for select to authenticated
  using (exists (
    select 1 from request_versions where request_versions.id = bookings.request_version_id
  ));

-- A lead sees a person only once that person is booked on one of their projects. They keep
-- seeing the person if the booking is refused or cancelled, because they already know the name.
create policy "if booked on a visible project, or everything" on people
  for select to authenticated
  using (
    (select private.sees_everything())
    or exists (select 1 from bookings where bookings.person_id = people.id)
  );

-- A lead needs the level to judge a compromise, such as mid-level instead of senior.
create policy "if the person is visible" on person_skills
  for select to authenticated
  using (exists (select 1 from people where people.id = person_skills.person_id));

-- A lead must not work out who is available, so time off stays hidden from them.
create policy "everything only" on time_off
  for select to authenticated using ((select private.sees_everything()));

-- The list of skills isn't sensitive.
create policy "everyone logged in" on skills
  for select to authenticated using (true);
