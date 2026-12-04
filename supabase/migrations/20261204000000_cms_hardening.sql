-- CMS security hardening --------------------------------------------------
-- 1. Nobody can make themselves an editor any more. Before, the first account
--    to sign in became the editor; with public sign-ups switched on, a
--    stranger could have created an account and claimed the CMS first (and
--    again if every editor account were ever deleted). Editors are now only
--    added by an existing editor, or by the project owner in the SQL editor:
--      insert into public.cms_admins (user_id, email)
--      select id, email from auth.users where email = 'you@example.com';
-- 2. Visitors read published projects through a policy that needs no
--    function call, so the editor check is no longer callable signed out.
-- 3. Trigger functions can't be called through the API.
-- 4. Uploads must carry a known media file extension (the bucket already
--    limits the content type).
-- 5. The history trigger is back to its plain form.

create or replace function public.claim_cms_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_cms_admin();
$$;

drop policy if exists "Anyone reads published projects" on public.projects;
drop policy if exists "Public reads published projects" on public.projects;
create policy "Public reads published projects" on public.projects
  for select to anon, authenticated using (published);
drop policy if exists "Editors read all projects" on public.projects;
create policy "Editors read all projects" on public.projects
  for select to authenticated using (public.is_cms_admin());

revoke all on function public.is_cms_admin() from public, anon;
grant execute on function public.is_cms_admin() to authenticated;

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

revoke all on function public.track_content_version() from public, anon, authenticated;
revoke all on function public.stamp_content() from public, anon, authenticated;

drop policy if exists "Editors upload media" on storage.objects;
create policy "Editors upload media" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'media'
    and public.is_cms_admin()
    and lower(storage.extension(name)) = any (array['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'svg', 'mp4', 'webm', 'pdf'])
  );
drop policy if exists "Editors change media" on storage.objects;
create policy "Editors change media" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and public.is_cms_admin())
  with check (
    bucket_id = 'media'
    and public.is_cms_admin()
    and lower(storage.extension(name)) = any (array['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'svg', 'mp4', 'webm', 'pdf'])
  );
