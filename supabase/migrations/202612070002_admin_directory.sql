begin;

-- A narrow read interface for the workspace. The table's own-profile policies
-- and column-level update grants still govern direct access to profiles.
create function public.admin_profile_directory()
returns table (id uuid, display_name text, role public.account_role)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.display_name, p.role
  from public.profiles as p
  where exists (
    select 1 from public.profiles as viewer
    where viewer.id = (select auth.uid()) and viewer.role = 'admin'
  );
$$;

create function public.admin_profile_counts()
returns table (role public.account_role, total bigint)
language sql stable security invoker set search_path = ''
as $$
  select p.role, count(*) from public.admin_profile_directory() as p group by p.role;
$$;

revoke all on function public.admin_profile_directory() from public, anon, authenticated;
revoke all on function public.admin_profile_counts() from public, anon, authenticated;
grant execute on function public.admin_profile_directory() to authenticated;
grant execute on function public.admin_profile_counts() to authenticated;

commit;
