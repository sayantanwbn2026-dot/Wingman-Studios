-- Invoices for client projects, and the studio's own billing details.
-- Both hold bank and tax details, so both are for CMS editors only: visitors
-- can't read, add or change anything here. Run after 20261216000000_agency.sql.

/* Invoices ---------------------------------------------------------------- */
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- An invoice outlives the project it was for.
  client_project_id uuid references public.client_projects (id) on delete set null,
  number text not null unique check (char_length(btrim(number)) between 1 and 40),
  status text not null default 'draft' check (status in ('draft', 'sent', 'paid', 'void')),
  issued_on date not null default current_date,
  due_on date,
  paid_on date,
  client text not null default '' check (char_length(client) <= 200),
  currency text not null default 'INR' check (char_length(currency) = 3),
  total numeric(14, 2) not null default 0,
  -- Who it's to, the lines, discount, tax, notes; and, once it's sent, a copy
  -- of the studio's details as they were (src/admin/invoice/model.ts).
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object')
);
create index if not exists invoices_issued_idx on public.invoices (issued_on desc);
create index if not exists invoices_project_idx on public.invoices (client_project_id);

/* The studio's billing details: one row. ----------------------------------- */
create table if not exists public.billing_profile (
  id boolean primary key default true check (id),
  updated_at timestamptz not null default now(),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object')
);

/* Housekeeping ------------------------------------------------------------- */
drop trigger if exists invoices_touch on public.invoices;
create trigger invoices_touch before update on public.invoices for each row execute function public.touch_updated_at();
drop trigger if exists billing_profile_touch on public.billing_profile;
create trigger billing_profile_touch before update on public.billing_profile for each row execute function public.touch_updated_at();

/* Access ------------------------------------------------------------------- */
alter table public.invoices enable row level security;
alter table public.billing_profile enable row level security;

drop policy if exists "Editors read invoices" on public.invoices;
create policy "Editors read invoices" on public.invoices
  for select to authenticated using (public.is_cms_admin());
drop policy if exists "Editors add invoices" on public.invoices;
create policy "Editors add invoices" on public.invoices
  for insert to authenticated with check (public.is_cms_admin());
drop policy if exists "Editors change invoices" on public.invoices;
create policy "Editors change invoices" on public.invoices
  for update to authenticated using (public.is_cms_admin()) with check (public.is_cms_admin());
-- Only drafts can be deleted: a sent invoice is cancelled instead, so the
-- numbers never have an unexplained gap.
drop policy if exists "Editors delete draft invoices" on public.invoices;
create policy "Editors delete draft invoices" on public.invoices
  for delete to authenticated using (public.is_cms_admin() and status = 'draft');

drop policy if exists "Editors manage billing details" on public.billing_profile;
create policy "Editors manage billing details" on public.billing_profile
  for all to authenticated using (public.is_cms_admin()) with check (public.is_cms_admin());

revoke all on public.invoices, public.billing_profile from anon, authenticated;
grant select, insert, update, delete on public.invoices to authenticated;
grant select, insert, update on public.billing_profile to authenticated;
