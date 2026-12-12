begin;
-- Apply only after enrolling an administrator and testing a fresh AAL2 login.
-- All current administrative product access requires a verified second factor.
create policy "Droply products admin AAL2" on public.products as restrictive for all to authenticated
using ((select auth.jwt()->>'aal')='aal2') with check ((select auth.jwt()->>'aal')='aal2');
create policy "Droply asset admin AAL2" on storage.objects as restrictive for all to authenticated
using (bucket_id not in ('product-images','product-files') or (select auth.jwt()->>'aal')='aal2')
with check (bucket_id not in ('product-images','product-files') or (select auth.jwt()->>'aal')='aal2');
create policy "Droply affiliate application AAL2" on public.affiliate_applications as restrictive for select to authenticated
using (user_id=(select auth.uid()) or (select auth.jwt()->>'aal')='aal2');
-- Preserve existing signatures, grants, logic and transactional locks.
create or replace function public.admin_profile_directory()
returns table (id uuid, display_name text, role public.account_role)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.display_name, p.role
  from public.profiles as p
  where exists (
    select 1 from public.profiles as viewer
    where viewer.id = (select auth.uid()) and viewer.role = 'admin' and (select auth.jwt()->>'aal')='aal2'
  );
$$;

create or replace function public.review_affiliate_application(p_user uuid,p_approve boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare actor uuid := auth.uid(); target_role public.account_role;
begin
  if actor is null or actor=p_user or p_approve is null or not exists(
    select 1 from public.profiles p where p.id=actor and p.role='admin' and (select auth.jwt()->>'aal')='aal2'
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

create or replace function public.admin_affiliate_queue()
returns table(user_id uuid,display_name text,promotion_plan text,status public.affiliate_application_status,submitted_at timestamptz,reviewed_at timestamptz)
language sql stable security definer set search_path = '' as $$
 select a.user_id,p.display_name,a.promotion_plan,a.status,a.submitted_at,a.reviewed_at
 from public.affiliate_applications a join public.profiles p on p.id=a.user_id
 where exists(select 1 from public.profiles viewer where viewer.id=auth.uid() and viewer.role='admin' and (select auth.jwt()->>'aal')='aal2')
$$;

create or replace function public.affiliate_product_rates()
returns table(product_id uuid,commission_percent integer)
language sql stable security definer set search_path = '' as $$
 select p.id,p.commission_percent from public.products p
 join public.published_catalog() c on c.id=p.id
 where exists(select 1 from public.profiles viewer where viewer.id=auth.uid() and (viewer.role='affiliate' or (viewer.role='admin' and (select auth.jwt()->>'aal')='aal2')))
$$;

create or replace function public.admin_test_orders()
returns table(id uuid,buyer_name text,product_name text,total integer,payment_method text,status text,created_at timestamptz,affiliate_name text,commission_percent integer,estimated_commission integer)
language sql stable security definer set search_path='' as $$
 select o.id,b.display_name,o.product_name,o.total,o.payment_method,o.status,o.created_at,a.display_name,o.commission_percent,o.estimated_commission
 from public.test_orders o join public.profiles b on b.id=o.buyer_id left join public.profiles a on a.id=o.affiliate_id
 where exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin' and (select auth.jwt()->>'aal')='aal2')
$$;

create or replace function public.confirm_test_payment(p_order uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); item public.test_orders%rowtype;
begin
 if actor is null or not exists(select 1 from public.profiles p where p.id=actor and p.role='admin' and (select auth.jwt()->>'aal')='aal2') then raise exception 'Admin required'; end if;
 select * into item from public.test_orders o where o.id=p_order for update;
 if not found then return false; end if;
 if item.status='test_paid' then return exists(select 1 from public.test_payment_events e where e.order_id=p_order); end if;
 if item.status<>'test_pending' then return false; end if;
 insert into public.test_payment_events(order_id,confirmed_by) values(p_order,actor);
 if item.affiliate_id is not null and item.affiliate_id<>item.buyer_id and exists(
  select 1 from public.profiles p join public.affiliate_applications a on a.user_id=p.id
  where p.id=item.affiliate_id and p.role='affiliate' and a.status='approved'
 ) then
  insert into public.test_commissions(order_id,affiliate_id,product_name,amount)
  values(item.id,item.affiliate_id,item.product_name,item.estimated_commission);
 end if;
 update public.test_orders set status='test_paid' where id=p_order;
 return true;
end; $$;

create or replace function public.admin_test_analytics(p_from date,p_to date) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare lo timestamptz; hi timestamptz; result jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin' and (select auth.jwt()->>'aal')='aal2') then raise exception 'Admin required'; end if;
 if p_from is null or p_to is null or p_from>p_to or p_to-p_from>365 or p_to>(now() at time zone 'Asia/Jakarta')::date then raise exception 'Invalid analytics period'; end if;
 lo:=p_from::timestamp at time zone 'Asia/Jakarta';
 hi:=(p_to+1)::timestamp at time zone 'Asia/Jakarta';
 with paid as materialized (
  select o.id,o.product_id,o.product_name,o.total,e.confirmed_at,
    (e.confirmed_at at time zone 'Asia/Jakarta')::date as day,
    p.category::text as category,c.affiliate_id,c.amount as commission,a.display_name as affiliate_name
  from public.test_payment_events e
  join public.test_orders o on o.id=e.order_id and o.status='test_paid'
  join public.products p on p.id=o.product_id
  left join public.test_commissions c on c.order_id=o.id
  left join public.profiles a on a.id=c.affiliate_id
  where e.confirmed_at>=lo and e.confirmed_at<hi
 ), daily as (
  select day,sum(total) as revenue,count(*) as sales from paid group by day
 ), cats as (
  select category as name,count(*) as count from paid group by category
 ), products as (
  select product_id as id,(array_agg(product_name order by confirmed_at desc,id desc))[1] as name,count(*) as sales from paid group by product_id order by sales desc,product_id limit 5
 ), affiliates as (
  select affiliate_id as id,coalesce(max(affiliate_name),'Partner') as name,count(*) as sales from paid where affiliate_id is not null group by affiliate_id order by sales desc,affiliate_id limit 5
 ), recent as (
  select id,day,product_name as name,total as amount,confirmed_at from paid order by confirmed_at desc,id desc limit 5
 ), created as (
  select count(*) as total,count(*) filter(where status='test_pending') as pending,count(*) filter(where status='test_cancelled') as cancelled from public.test_orders where created_at>=lo and created_at<hi
 )
 select jsonb_build_object(
  'revenue',coalesce((select sum(total) from paid),0),
  'sales',(select count(*) from paid),
  'commission',coalesce((select sum(commission) from paid),0),
  'created',created.total,'pending',created.pending,'cancelled',created.cancelled,
  'days',coalesce((select jsonb_agg(to_jsonb(d) order by d.day) from daily d),'[]'::jsonb),
  'categories',coalesce((select jsonb_agg(to_jsonb(c) order by c.count desc,c.name) from cats c),'[]'::jsonb),
  'products',coalesce((select jsonb_agg(to_jsonb(p) order by p.sales desc,p.id) from products p),'[]'::jsonb),
  'affiliates',coalesce((select jsonb_agg(to_jsonb(a) order by a.sales desc,a.id) from affiliates a),'[]'::jsonb),
  'recent',coalesce((select jsonb_agg(to_jsonb(r)-'confirmed_at' order by r.confirmed_at desc,r.id desc) from recent r),'[]'::jsonb)
 ) into result from created;
 return result;
end; $$;

create or replace function public.release_test_commission(p_order uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); partner uuid; item public.test_commissions%rowtype;
begin
 if actor is null or not exists(select 1 from public.profiles where id=actor and role='admin' and (select auth.jwt()->>'aal')='aal2') then raise exception 'Admin required'; end if;
 select affiliate_id into partner from public.test_commissions where order_id=p_order;
 if not found then return false; end if;
 -- All wallet writes for one affiliate serialize on its profile row.
 perform 1 from public.profiles p where p.id=partner and p.role='affiliate' for update;
 if not found or not exists(select 1 from public.affiliate_applications where user_id=partner and status='approved') then return false; end if;
 select * into item from public.test_commissions where order_id=p_order and affiliate_id=partner;
 if not found then return false; end if;
 insert into public.test_wallet_credits(order_id,affiliate_id,product_name,amount,released_by)
 values(item.order_id,partner,item.product_name,item.amount,actor) on conflict(order_id) do nothing;
 return true;
end; $$;

create or replace function public.review_test_withdrawal(p_id uuid,p_approve boolean) returns boolean
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); partner uuid; item public.test_withdrawals%rowtype; target text;
begin
 if actor is null or p_approve is null or not exists(select 1 from public.profiles where id=actor and role='admin' and (select auth.jwt()->>'aal')='aal2') then raise exception 'Admin required'; end if;
 select affiliate_id into partner from public.test_withdrawals where id=p_id;
 if not found then return false; end if;
 perform 1 from public.profiles where id=partner for update;
 if not found then return false; end if;
 select * into item from public.test_withdrawals where id=p_id and affiliate_id=partner for update;
 if not found then return false; end if;
 target:=case when p_approve then 'completed' else 'rejected' end;
 if item.status=target then return true; end if;
 if item.status<>'requested' then return false; end if;
 if p_approve and not exists(select 1 from public.profiles p join public.affiliate_applications a on a.user_id=p.id where p.id=partner and p.role='affiliate' and a.status='approved') then return false; end if;
 update public.test_withdrawals set status=target,reviewed_by=actor,reviewed_at=now() where id=p_id;
 return true;
end; $$;

create or replace function public.admin_test_wallet_queue() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and role='admin' and (select auth.jwt()->>'aal')='aal2') then raise exception 'Admin required'; end if;
 with held as (
 select c.order_id,c.product_name,c.amount,c.created_at,p.display_name
 from public.test_commissions c join public.profiles p on p.id=c.affiliate_id
 where not exists(select 1 from public.test_wallet_credits w where w.order_id=c.order_id)
 order by c.created_at,c.order_id limit 100
 ), withdrawals as (
 select w.id,w.amount,w.status,w.created_at,w.reviewed_at,p.display_name
 from public.test_withdrawals w join public.profiles p on p.id=w.affiliate_id
 order by (w.status='requested') desc,w.created_at desc,w.id limit 100
 )
 select jsonb_build_object('held',coalesce((select jsonb_agg(to_jsonb(h) order by h.created_at,h.order_id) from held h),'[]'::jsonb),
 'withdrawals',coalesce((select jsonb_agg(to_jsonb(w) order by (w.status='requested') desc,w.created_at desc,w.id) from withdrawals w),'[]'::jsonb)) into result;
 return result;
end; $$;

create or replace function public.admin_security_audit(p_limit integer default 100)
returns table(id bigint,occurred_at timestamptz,actor_id uuid,source text,target_id uuid,operation text,details jsonb)
language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin' and (select auth.jwt()->>'aal')='aal2') then raise exception 'Admin required'; end if;
 return query select a.id,a.occurred_at,a.actor_id,a.source,a.target_id,a.operation,a.details
 from public.security_audit_events a order by a.occurred_at desc,a.id desc limit least(200,greatest(1,coalesce(p_limit,100)));
end; $$;
commit;
