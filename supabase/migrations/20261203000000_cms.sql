-- Wingman Studio CMS ---------------------------------------------------------
-- Content the website reads, the editors who may change it, a history of
-- every change, and the media bucket for uploads.
--
-- Security model
--   * Anyone (the public website) can READ documents and published projects.
--   * Only accounts listed in cms_admins can WRITE anything.
--   * The first account to sign in to /admin becomes the first editor
--     (claim_cms_admin). After that, editors add others from the CMS.
--   * Recommended: turn off "Allow new users to sign up" in Supabase Auth, and
--     create editor accounts from the dashboard.

create extension if not exists pgcrypto;

-- Documents: one row per page, collection or site setting ("home", "faqs"…)
create table if not exists public.site_documents (
  key         text primary key check (key ~ '^[a-zA-Z0-9_]+$'),
  data        jsonb not null,
  updated_at  timestamptz not null default now(),
  updated_by  uuid references auth.users (id) on delete set null
);

-- Projects: one row per project page, ordered by sort
create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  sort        integer not null default 0,
  published   boolean not null default true,
  data        jsonb not null,
  updated_at  timestamptz not null default now(),
  updated_by  uuid references auth.users (id) on delete set null
);
create index if not exists projects_sort_idx on public.projects (sort);

-- History: the previous version of a row, kept on every save and delete
create table if not exists public.content_versions (
  id          bigint generated always as identity primary key,
  kind        text not null check (kind in ('document', 'project')),
  ref         text not null,
  data        jsonb not null,
  published   boolean,
  slug        text,
  created_at  timestamptz not null default now(),
  created_by  uuid
);
create index if not exists content_versions_ref_idx on public.content_versions (kind, ref, created_at desc);

-- Editors
create table if not exists public.cms_admins (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  email       text,
  created_at  timestamptz not null default now()
);

-- Helpers ------------------------------------------------------------------
create or replace function public.is_cms_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.cms_admins where user_id = auth.uid());
$$;

-- The very first signed-in account becomes the first editor. Later calls by
-- anyone not already an editor do nothing.
create or replace function public.claim_cms_admin()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  em  text;
begin
  if uid is null then
    return false;
  end if;
  if exists (select 1 from public.cms_admins where user_id = uid) then
    return true;
  end if;
  if exists (select 1 from public.cms_admins) then
    return false;
  end if;
  select email into em from auth.users where id = uid;
  insert into public.cms_admins (user_id, email) values (uid, em);
  return true;
end;
$$;

-- Editors add an existing account (created in Supabase Auth) by email.
create or replace function public.add_cms_admin(p_email text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  target uuid;
begin
  if not public.is_cms_admin() then
    raise exception 'Only editors can add editors';
  end if;
  select id into target from auth.users where lower(email) = lower(trim(p_email)) limit 1;
  if target is null then
    return 'not_found';
  end if;
  insert into public.cms_admins (user_id, email) values (target, lower(trim(p_email)))
  on conflict (user_id) do nothing;
  return 'added';
end;
$$;

create or replace function public.remove_cms_admin(p_user uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_cms_admin() then
    raise exception 'Only editors can remove editors';
  end if;
  if (select count(*) from public.cms_admins) <= 1 then
    return 'last_editor';
  end if;
  delete from public.cms_admins where user_id = p_user;
  return 'removed';
end;
$$;

create or replace function public.list_cms_admins()
returns table (user_id uuid, email text, created_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select a.user_id, coalesce(u.email, a.email), a.created_at
  from public.cms_admins a
  left join auth.users u on u.id = a.user_id
  where public.is_cms_admin()
  order by a.created_at;
$$;

-- Stamp who changed what, and when.
create or replace function public.stamp_content()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

-- Keep the previous version on every update and delete (last 40 per item).
create or replace function public.track_content_version()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_kind text;
  v_ref  text;
begin
  if tg_table_name = 'site_documents' then
    v_kind := 'document';
    v_ref := old.key;
    insert into public.content_versions (kind, ref, data, created_by)
    values (v_kind, v_ref, old.data, auth.uid());
  else
    v_kind := 'project';
    v_ref := old.id::text;
    insert into public.content_versions (kind, ref, data, published, slug, created_by)
    values (v_kind, v_ref, old.data, old.published, old.slug, auth.uid());
  end if;
  delete from public.content_versions
  where id in (
    select id from public.content_versions
    where kind = v_kind and ref = v_ref
    order by created_at desc
    offset 40
  );
  return null;
end;
$$;

drop trigger if exists site_documents_stamp on public.site_documents;
create trigger site_documents_stamp before insert or update on public.site_documents
  for each row execute function public.stamp_content();
drop trigger if exists projects_stamp on public.projects;
create trigger projects_stamp before insert or update on public.projects
  for each row execute function public.stamp_content();

drop trigger if exists site_documents_history on public.site_documents;
create trigger site_documents_history after update or delete on public.site_documents
  for each row execute function public.track_content_version();
drop trigger if exists projects_history on public.projects;
create trigger projects_history after update or delete on public.projects
  for each row execute function public.track_content_version();

-- Row level security -------------------------------------------------------
alter table public.site_documents  enable row level security;
alter table public.projects        enable row level security;
alter table public.content_versions enable row level security;
alter table public.cms_admins      enable row level security;

drop policy if exists "Anyone reads documents" on public.site_documents;
create policy "Anyone reads documents" on public.site_documents
  for select using (true);
drop policy if exists "Editors write documents" on public.site_documents;
create policy "Editors write documents" on public.site_documents
  for all to authenticated using (public.is_cms_admin()) with check (public.is_cms_admin());

drop policy if exists "Anyone reads published projects" on public.projects;
create policy "Anyone reads published projects" on public.projects
  for select using (published or public.is_cms_admin());
drop policy if exists "Editors write projects" on public.projects;
create policy "Editors write projects" on public.projects
  for all to authenticated using (public.is_cms_admin()) with check (public.is_cms_admin());

drop policy if exists "Editors read history" on public.content_versions;
create policy "Editors read history" on public.content_versions
  for select to authenticated using (public.is_cms_admin());

drop policy if exists "Editors see editors" on public.cms_admins;
create policy "Editors see editors" on public.cms_admins
  for select to authenticated using (public.is_cms_admin());

grant select on public.site_documents, public.projects to anon, authenticated;
grant insert, update, delete on public.site_documents, public.projects to authenticated;
grant select on public.content_versions, public.cms_admins to authenticated;
revoke all on function public.claim_cms_admin() from public, anon;
revoke all on function public.add_cms_admin(text) from public, anon;
revoke all on function public.remove_cms_admin(uuid) from public, anon;
revoke all on function public.list_cms_admins() from public, anon;
grant execute on function public.is_cms_admin() to anon, authenticated;
grant execute on function public.claim_cms_admin() to authenticated;
grant execute on function public.add_cms_admin(text) to authenticated;
grant execute on function public.remove_cms_admin(uuid) to authenticated;
grant execute on function public.list_cms_admins() to authenticated;

-- Media bucket -------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 52428800,
        array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'image/avif', 'video/mp4', 'video/webm', 'application/pdf'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Media is public" on storage.objects;
create policy "Media is public" on storage.objects
  for select using (bucket_id = 'media');
drop policy if exists "Editors upload media" on storage.objects;
create policy "Editors upload media" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.is_cms_admin());
drop policy if exists "Editors change media" on storage.objects;
create policy "Editors change media" on storage.objects
  for update to authenticated using (bucket_id = 'media' and public.is_cms_admin());
drop policy if exists "Editors delete media" on storage.objects;
create policy "Editors delete media" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.is_cms_admin());
