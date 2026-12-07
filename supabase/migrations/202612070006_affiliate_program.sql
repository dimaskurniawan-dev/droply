begin;
create type public.affiliate_application_status as enum ('pending','approved','rejected');
create table public.affiliate_applications (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  promotion_plan text not null check (char_length(btrim(promotion_plan)) between 10 and 1000),
  status public.affiliate_application_status not null default 'pending',
  referral_code text unique check (referral_code ~ '^[a-f0-9]{32}$'),
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references public.profiles(id) on delete set null,
  check ((status = 'approved') = (referral_code is not null))
);
create index affiliate_applications_status_idx on public.affiliate_applications(status,submitted_at desc);
alter table public.affiliate_applications enable row level security;
revoke all on table public.affiliate_applications from public, anon, authenticated;
grant select on table public.affiliate_applications to authenticated;
create policy "Read own affiliate application" on public.affiliate_applications for select to authenticated
using ((select auth.uid()) = user_id);
create policy "Admin reads affiliate applications" on public.affiliate_applications for select to authenticated
using (exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='admin'));

create function public.submit_affiliate_application(p_plan text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); actor_role public.account_role;
begin
  select role into actor_role from public.profiles where id=actor for update;
  if actor is null or actor_role is distinct from 'customer'::public.account_role
     or not exists(select 1 from auth.users u where u.id=actor and u.email_confirmed_at is not null)
     or p_plan is null or char_length(btrim(p_plan)) not between 10 and 1000 then
    raise exception 'Invalid affiliate application';
  end if;
  insert into public.affiliate_applications(user_id,promotion_plan)
  values(actor,btrim(p_plan))
  on conflict(user_id) do update set promotion_plan=excluded.promotion_plan,
    status='pending',submitted_at=now(),reviewed_at=null,reviewed_by=null
    where affiliate_applications.status='rejected';
  return found;
end;
$$;

create function public.review_affiliate_application(p_user uuid,p_approve boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); target_role public.account_role;
begin
  if actor is null or actor=p_user or p_approve is null or not exists(
    select 1 from public.profiles p where p.id=actor and p.role='admin'
  ) then raise exception 'Admin required'; end if;
  select role into target_role from public.profiles where id=p_user for update;
  if target_role is distinct from 'customer'::public.account_role then return false; end if;
  update public.affiliate_applications set
    status=case when p_approve then 'approved'::public.affiliate_application_status else 'rejected'::public.affiliate_application_status end,
    referral_code=case when p_approve then replace(gen_random_uuid()::text,'-','') else null end,
    reviewed_at=now(),reviewed_by=actor
  where user_id=p_user and status='pending';
  if not found then return false; end if;
  if p_approve then update public.profiles set role='affiliate' where id=p_user; end if;
  return true;
end;
$$;

-- Dedicated minimal projection for admin; no auth email or private product paths.
create function public.admin_affiliate_queue()
returns table(user_id uuid,display_name text,promotion_plan text,status public.affiliate_application_status,submitted_at timestamptz,reviewed_at timestamptz)
language sql stable security definer set search_path = '' as $$
 select a.user_id,p.display_name,a.promotion_plan,a.status,a.submitted_at,a.reviewed_at
 from public.affiliate_applications a join public.profiles p on p.id=a.user_id
 where exists(select 1 from public.profiles viewer where viewer.id=auth.uid() and viewer.role='admin')
$$;

create function public.affiliate_product_rates()
returns table(product_id uuid,commission_percent integer)
language sql stable security definer set search_path = '' as $$
 select p.id,p.commission_percent from public.products p
 join public.published_catalog() c on c.id=p.id
 where exists(select 1 from public.profiles viewer where viewer.id=auth.uid() and viewer.role in ('affiliate','admin'))
$$;
revoke all on function public.submit_affiliate_application(text), public.review_affiliate_application(uuid,boolean),
 public.admin_affiliate_queue(), public.affiliate_product_rates() from public, anon, authenticated;
grant execute on function public.submit_affiliate_application(text), public.review_affiliate_application(uuid,boolean),
 public.admin_affiliate_queue(), public.affiliate_product_rates() to authenticated;
commit;
