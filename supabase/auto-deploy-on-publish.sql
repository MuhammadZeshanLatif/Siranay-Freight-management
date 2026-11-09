-- ============================================================
-- Auto-deploy the website when a blog post is published, updated while live, or unpublished.
-- Supabase calls GitHub, and GitHub Actions rebuilds and deploys to Hostinger (2–4 minutes).
--
-- Before running:
--   1. GitHub → Settings (your profile) → Developer settings → Personal access tokens →
--      Fine-grained tokens → Generate new token
--        Repository access: Only select repositories → Siranay-Freight-management
--        Permissions → Repository permissions → Contents: Read and write
--      Copy the token (starts with github_pat_).
--   2. Paste it below in place of PASTE_GITHUB_TOKEN_HERE, then Run this whole file once.
--      The token is stored encrypted in Supabase Vault, not in any table.
-- Safe to re-run (it updates the stored token).
-- ============================================================

create extension if not exists pg_net with schema extensions;

do $$
declare token text := 'PASTE_GITHUB_TOKEN_HERE';
begin
  if token = 'PASTE_GITHUB_TOKEN_HERE' then
    raise exception 'Paste your GitHub token into this file first.';
  end if;
  if exists (select 1 from vault.secrets where name = 'github_deploy_token') then
    perform vault.update_secret((select id from vault.secrets where name = 'github_deploy_token'), token);
  else
    perform vault.create_secret(token, 'github_deploy_token', 'Triggers the Siranay Hostinger deploy workflow');
  end if;
end $$;

create or replace function public.siranay_trigger_deploy()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  token text;
  was_live boolean := tg_op in ('UPDATE', 'DELETE') and old.status = 'published';
  is_live boolean := tg_op <> 'DELETE' and new.status = 'published';
begin
  -- Drafts being edited don't change the website, so they don't trigger a deploy.
  if not (was_live or is_live) then
    return null;
  end if;
  select decrypted_secret into token from vault.decrypted_secrets where name = 'github_deploy_token';
  if token is null then
    return null;
  end if;
  perform net.http_post(
    url := 'https://api.github.com/repos/MuhammadZeshanLatif/Siranay-Freight-management/dispatches',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || token,
      'Accept', 'application/vnd.github+json',
      'X-GitHub-Api-Version', '2022-11-28',
      'User-Agent', 'siranay-supabase'
    ),
    body := jsonb_build_object('event_type', 'blog-changed', 'client_payload',
      jsonb_build_object('slug', coalesce(new.slug, old.slug), 'status', coalesce(new.status, 'deleted')))
  );
  return null;
end;
$$;

revoke all on function public.siranay_trigger_deploy() from public, anon, authenticated;

drop trigger if exists blog_posts_deploy on public.blog_posts;
create trigger blog_posts_deploy
  after insert or update or delete on public.blog_posts
  for each row execute function public.siranay_trigger_deploy();

-- Check: shows the last calls Supabase made to GitHub (status 204 = deploy started).
-- select id, status_code, created from net._http_response order by created desc limit 5;
