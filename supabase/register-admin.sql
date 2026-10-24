-- Run AFTER creating the user in Authentication > Users.
-- Set the email and role below, then Run. Re-running with a different role changes that user's role.
--   'full'     → sees everything, including Blog Posts
--   'contacts' → sees Dashboard, Carrier Inquiries and Contact Messages only (no blog)
do $$
declare
  admin_email text := lower('simoneloveshour@gmail.com');
  admin_role  text := 'contacts';
begin
  if not exists (select 1 from auth.users where lower(email) = admin_email) then
    raise exception 'User % not found. Create it in Authentication > Users first.', admin_email;
  end if;
  insert into public.admin_users (user_id, role)
  select id, admin_role from auth.users where lower(email) = admin_email
  on conflict (user_id) do update set role = excluded.role;
end $$;

-- Check: lists every admin and their role
select u.email, a.role from public.admin_users a join auth.users u on u.id = a.user_id order by a.role, u.email;
