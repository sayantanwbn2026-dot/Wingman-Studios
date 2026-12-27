-- The studio's back office: leads from the website (and anywhere else),
-- what happened with each one, and the client projects they turn into.
--
-- Visitors can only *add* a lead (through the brief on the contact page);
-- they can never read, change or list them. Everything else is for CMS
-- editors only (public.is_cms_admin()).

/* Leads ------------------------------------------------------------------ */
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 200),
  email text not null check (char_length(email) <= 320 and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  company text check (char_length(company) <= 200),
  needs text[] not null default '{}' check (cardinality(needs) <= 12),
  budget text check (char_length(budget) <= 120),
  timeline text check (char_length(timeline) <= 120),
  message text check (char_length(message) <= 5000),
  -- Where it came from: website, estimator, call, referral, manual…
  source text not null default 'website' check (char_length(source) <= 60),
  page text check (char_length(page) <= 500),
  referrer text check (char_length(referrer) <= 500),
  utm jsonb not null default '{}'::jsonb,
  -- The pipeline.
  status text not null default 'new' check (status in ('new', 'contacted', 'call', 'proposal', 'won', 'lost', 'spam')),
  value numeric(12, 2),
  next_action text check (char_length(next_action) <= 300),
  next_action_on date,
  notes text,
  lost_reason text check (char_length(lost_reason) <= 300)
);
create index if not exists leads_created_idx on public.leads (created_at desc);
create index if not exists leads_status_idx on public.leads (status);

/* What happened, in order: status changes (automatic), notes, emails, calls. */
create table if not exists public.lead_activity (
  id bigint generated always as identity primary key,
  lead_id uuid not null references public.leads (id) on delete cascade,
  created_at timestamptz not null default now(),
  kind text not null default 'note' check (kind in ('note', 'status', 'email', 'call', 'meeting')),
  body text not null check (char_length(body) <= 5000),
  created_by uuid default auth.uid()
);
create index if not exists lead_activity_lead_idx on public.lead_activity (lead_id, created_at desc);

/* Client projects (the work itself, not the portfolio) -------------------- */
create table if not exists public.client_projects (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  lead_id uuid references public.leads (id) on delete set null,
  name text not null check (char_length(name) between 1 and 200),
  client text not null default '' check (char_length(client) <= 200),
  contact_name text,
  contact_email text,
  stage text not null default 'kickoff' check (stage in ('agreement', 'kickoff', 'design', 'build', 'launch', 'care', 'done', 'paused')),
  starts_on date,
  due_on date,
  fee numeric(12, 2),
  currency text not null default 'INR' check (char_length(currency) = 3),
  -- [{ "title": "Brand identity", "due": "2026-12-20", "done": false }]
  deliverables jsonb not null default '[]'::jsonb check (jsonb_typeof(deliverables) = 'array'),
  -- [{ "label": "Deposit", "share": 40, "amount": 100000, "invoiced_on": null, "paid_on": null }]
  milestones jsonb not null default '[]'::jsonb check (jsonb_typeof(milestones) = 'array'),
  -- [{ "label": "Figma", "url": "https://…" }]
  links jsonb not null default '[]'::jsonb check (jsonb_typeof(links) = 'array'),
  notes text
);
create index if not exists client_projects_stage_idx on public.client_projects (stage);

/* Housekeeping ----------------------------------------------------------- */
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists leads_touch on public.leads;
create trigger leads_touch before update on public.leads for each row execute function public.touch_updated_at();
drop trigger if exists client_projects_touch on public.client_projects;
create trigger client_projects_touch before update on public.client_projects for each row execute function public.touch_updated_at();

/* Status changes write themselves into the activity log. */
create or replace function public.log_lead_status()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status is distinct from old.status then
    insert into public.lead_activity (lead_id, kind, body) values (new.id, 'status', old.status || ' → ' || new.status);
  end if;
  return new;
end $$;
drop trigger if exists leads_status_log on public.leads;
create trigger leads_status_log after update of status on public.leads for each row execute function public.log_lead_status();

/* Leads from the public: never more than 3 from one address an hour, or 60
   from everyone an hour (a flood is a bot, not a busy week), and a visitor
   can't set the pipeline fields. Editors adding leads by hand skip this. */
create or replace function public.guard_public_lead()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if public.is_cms_admin() then
    return new;
  end if;
  -- Dated here, or a back-dated brief would slip past the hourly limits.
  new.created_at := now();
  new.updated_at := now();
  new.status := 'new';
  new.value := null;
  new.next_action := null;
  new.next_action_on := null;
  new.notes := null;
  new.lost_reason := null;
  if (select count(*) from public.leads where lower(email) = lower(new.email) and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'too many briefs from this address — try again later' using errcode = 'P0001';
  end if;
  if (select count(*) from public.leads where created_at > now() - interval '1 hour') >= 60 then
    raise exception 'too many briefs right now — try again later' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists leads_guard on public.leads;
create trigger leads_guard before insert on public.leads for each row execute function public.guard_public_lead();

/* Access ----------------------------------------------------------------- */
alter table public.leads enable row level security;
alter table public.lead_activity enable row level security;
alter table public.client_projects enable row level security;

drop policy if exists "Anyone can send a brief" on public.leads;
create policy "Anyone can send a brief" on public.leads
  for insert to anon, authenticated with check (true);
drop policy if exists "Editors manage leads" on public.leads;
create policy "Editors manage leads" on public.leads
  for all to authenticated using (public.is_cms_admin()) with check (public.is_cms_admin());

drop policy if exists "Editors manage lead activity" on public.lead_activity;
create policy "Editors manage lead activity" on public.lead_activity
  for all to authenticated using (public.is_cms_admin()) with check (public.is_cms_admin());

drop policy if exists "Editors manage client projects" on public.client_projects;
create policy "Editors manage client projects" on public.client_projects
  for all to authenticated using (public.is_cms_admin()) with check (public.is_cms_admin());

-- Visitors may insert only the brief's own fields, and never read anything back.
revoke all on public.leads, public.lead_activity, public.client_projects from anon;
grant insert (name, email, company, needs, budget, timeline, message, source, page, referrer, utm) on public.leads to anon;
grant select, insert, update, delete on public.leads, public.client_projects to authenticated;
grant select, insert, delete on public.lead_activity to authenticated;
-- Triggers still run; they just can't be called through the API.
revoke all on function public.guard_public_lead() from public, anon, authenticated;
revoke all on function public.log_lead_status() from public, anon, authenticated;
