begin;
create index test_payment_events_confirmed_idx on public.test_payment_events(confirmed_at);
-- Aggregate on the server, avoid row limits and never expose raw buyer or visitor IDs.
create function public.admin_test_analytics(p_from date,p_to date) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare lo timestamptz; hi timestamptz; result jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin') then raise exception 'Admin required'; end if;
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
revoke all on function public.admin_test_analytics(date,date) from public,anon,authenticated;
grant execute on function public.admin_test_analytics(date,date) to authenticated;
commit;
