-- The 10 tables of the staffing tool.
--
-- Two ideas explain most of this file:
--   1. A request version is what the lead ASKED for. A booking is what they GET.
--   2. Anything we can calculate is not stored: availability, plans, indications, leadership numbers.
--
-- The tables are not protected until the next migration (access rules) has run.


-- ---------------------------------------------------------------------------
-- People and what they can do
-- ---------------------------------------------------------------------------

create table people (
  id                 uuid primary key default gen_random_uuid(),
  name               text not null,
  region             text not null,                 -- 'France', 'UK', 'Germany', 'US'
  city               text not null,
  accepts_remote     boolean not null default true,
  working_percentage numeric(5, 2) not null default 100
    check (working_percentage > 0 and working_percentage <= 100)
);

create table skills (
  id         uuid primary key default gen_random_uuid(),
  name       text not null unique,                  -- 'Time series analysis'
  group_name text not null                          -- 'Data and modelling', 'Languages' or 'Industries'
                                                    -- ("group" is a reserved word in SQL)
);

-- The level belongs to the skill, not to the person:
-- someone can be senior in time series and junior in computer vision.
-- Languages and industries have no level, so it stays empty for them.
create table person_skills (
  person_id uuid not null references people (id) on delete cascade,
  skill_id  uuid not null references skills (id) on delete cascade,
  level     text check (level in ('junior', 'mid-level', 'senior')),
  primary key (person_id, skill_id)
);

create table time_off (
  id         uuid primary key default gen_random_uuid(),
  person_id  uuid not null references people (id) on delete cascade,
  start_date date not null,
  end_date   date not null,                         -- included: the last day away
  check (end_date >= start_date)
);


-- ---------------------------------------------------------------------------
-- Who uses the tool
-- ---------------------------------------------------------------------------

-- Supabase keeps the login itself (email, password) in its own table, auth.users.
-- We only add the name and the role.
create table users (
  id   uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  role text not null check (role in ('account_lead', 'staffing_manager', 'leadership'))
);


-- ---------------------------------------------------------------------------
-- Projects and their conversation
-- ---------------------------------------------------------------------------

-- One customer contract per project. The contract columns can be empty,
-- because the lead may not know them yet when the conversation starts.
create table projects (
  id              uuid primary key default gen_random_uuid(),
  customer        text not null,
  region          text not null,
  account_lead_id uuid not null references users (id),
  contract_value  numeric(12, 2) check (contract_value >= 0),   -- in euros
  contract_start  date,
  contract_end    date,
  signed          boolean not null default false,
  -- Set by hand by Leadership or the Staffing Manager, never worked out from the value.
  priority        text not null default 'normal' check (priority in ('high', 'normal', 'low')),
  check (contract_end >= contract_start)
);

-- The conversation is only between the lead and the AI.
create table messages (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  author     text not null check (author in ('lead', 'ai')),
  text       text not null,
  created_at timestamptz not null default now()
);


-- ---------------------------------------------------------------------------
-- Requests and their versions
-- ---------------------------------------------------------------------------

-- One staffing need. Its details are in request_versions, because they can change.
create table requests (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  type       text not null check (type in ('workshop', 'scoping', 'delivery', 'support'))
);

-- Every submitted version is kept, so the original need stays visible after a change of plan.
create table request_versions (
  id             uuid primary key default gen_random_uuid(),
  request_id     uuid not null references requests (id) on delete cascade,
  version_number integer not null check (version_number >= 1),
  status         text not null default 'draft'
    check (status in ('draft', 'submitted', 'sent_back', 'agreed', 'replaced', 'cancelled')),
  change_reason  text,

  -- What the lead needs. Empty means "not answered yet".
  main_skill_id       uuid references skills (id),
  -- The main skill is matched by level. A required extra skill counts at any level.
  -- Lists of ids can't have a foreign key, so Python checks that the skills exist.
  required_skill_ids  uuid[] not null default '{}', -- extra skills the person must have
  preferred_skill_ids uuid[] not null default '{}', -- extra skills that would be nice
  number_of_people    integer check (number_of_people >= 1),
  accepted_levels     text[] not null default '{}'
    check (accepted_levels <@ array['junior', 'mid-level', 'senior']),
  share_of_time       numeric(5, 2) check (share_of_time > 0 and share_of_time <= 100),
  accepted_locations  text[] not null default '{}', -- cities, regions or 'remote'
  preferred_locations text[] not null default '{}',

  -- When. "A 2-day workshop any time in March" is stored as
  -- earliest_start March 1, latest_start March 30, end_date March 2, end_moves_with_start true.
  earliest_start       date,
  latest_start         date,                        -- same as earliest_start when the start is fixed
  end_date             date,                        -- the last day, if work begins on earliest_start
  end_moves_with_start boolean not null default true,   -- false: a later start doesn't move the end
  -- Python turns this on for workshops. A default here can't depend on the type of request.
  same_start_for_all   boolean not null default false,

  answer_needed_by     date,                        -- empty means "not urgent"
  answer_needed_reason text,
  note_for_manager     text,
  manager_comment      text,                        -- filled in when the manager sends the request back
  submitted_at         timestamptz,

  unique (request_id, version_number),
  check (latest_start >= earliest_start),
  check (end_date >= earliest_start),
  constraint latest_start_is_before_a_fixed_end check (end_moves_with_start or latest_start <= end_date),
  constraint extra_skill_is_required_or_preferred check (not required_skill_ids && preferred_skill_ids),

  -- An incomplete request stays a draft. Python tells the lead what is missing;
  -- this is the safety net in case Python has a bug.
  constraint only_drafts_can_be_incomplete check (
    status in ('draft', 'cancelled')
    or (
      main_skill_id is not null
      and number_of_people is not null
      and cardinality(accepted_levels) > 0
      and earliest_start is not null
      and latest_start is not null
      and end_date is not null
      and share_of_time is not null
      and cardinality(accepted_locations) > 0
      and submitted_at is not null
    )
  )
);

-- A request never has two agreed versions at the same time.
create unique index one_agreed_version_per_request
  on request_versions (request_id) where status = 'agreed';


-- ---------------------------------------------------------------------------
-- Bookings
-- ---------------------------------------------------------------------------

-- One person on one position of a request. A request for 2 people has positions 1 and 2.
-- Two bookings can share a position when two people cover it between them,
-- so (request_version_id, position) is not unique on purpose.
create table bookings (
  id                 uuid primary key default gen_random_uuid(),
  request_version_id uuid not null references request_versions (id) on delete cascade,
  position           integer not null check (position >= 1),
  person_id          uuid not null references people (id),
  start_date         date not null,
  end_date           date not null,                 -- included: the last day of work
  share_of_time      numeric(5, 2) not null check (share_of_time > 0 and share_of_time <= 100),
  status             text not null
    check (status in ('waiting_for_lead', 'confirmed', 'refused', 'cancelled')),
  reason             text,                          -- why it differs from the request, or why it ended
  approved_by        uuid not null references users (id),
  approved_at        timestamptz not null default now(),
  check (end_date >= start_date)
);


-- ---------------------------------------------------------------------------
-- Indexes on the columns we search by. Postgres doesn't index foreign keys by itself.
-- ---------------------------------------------------------------------------

create index on time_off (person_id);
create index on projects (account_lead_id);
create index on messages (project_id, created_at);
create index on requests (project_id);
create index on bookings (request_version_id);
create index on bookings (person_id);
