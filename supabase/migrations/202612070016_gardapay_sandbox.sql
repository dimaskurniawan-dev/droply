begin;
-- Only simulated GardaPay invoices; no production payment authority.
create table public.test_gardapay_invoices (
 order_id uuid primary key references public.test_orders(id) on delete cascade,
 gateway_id uuid unique,
 amount integer not null check(amount>=1000),
 reserved_at timestamptz not null default clock_timestamp(),
 gateway_created_ms bigint,
 gateway_expires_ms bigint,
 gateway_status text not null default 'reserved' check(gateway_status in ('reserved','pending','expired','paid')),
 transaction_id text unique,
 paid_ms bigint,
 check((transaction_id is null)=(paid_ms is null)),
 check((gateway_status='paid')=(transaction_id is not null)),
 check((gateway_id is null)=(gateway_status='reserved')),
 check((gateway_id is null)=(gateway_created_ms is null)),
 check((gateway_id is null)=(gateway_expires_ms is null))
);
alter table public.test_gardapay_invoices enable row level security;
revoke all on public.test_gardapay_invoices from public,anon,authenticated;

create function public.my_test_payment_route(p_order uuid) returns text
language sql stable security definer set search_path='' as $$
 select case when exists(select 1 from public.test_gardapay_invoices g where g.order_id=o.id) then 'gardapay'
 when exists(select 1 from public.test_qris_invoices q where q.order_id=o.id) then 'local'
 else 'none' end from public.test_orders o where o.id=p_order and o.buyer_id=auth.uid();
$$;

create function public.reserve_test_gardapay(p_order uuid,p_ts bigint,p_sig text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); item public.test_orders%rowtype; g public.test_gardapay_invoices%rowtype;
begin
 if actor is null or not exists(select 1 from auth.users u where u.id=actor and u.email_confirmed_at is not null) then raise exception 'Verified account required'; end if;
 if p_order is null or not droply_private.valid_referral_proof(concat_ws('|','gardapay-reserve-v1',actor::text,p_order::text,p_ts::text),p_ts,p_sig) then raise exception 'Invalid server proof'; end if;
 select * into item from public.test_orders where id=p_order and buyer_id=actor for update;
 if not found or item.payment_method<>'qris' or item.status not in ('test_pending','test_paid') then return null; end if;
 if exists(select 1 from public.test_qris_invoices q where q.order_id=item.id) then return null; end if;
 if item.status='test_pending' then
  insert into public.test_gardapay_invoices(order_id,amount) values(item.id,item.total) on conflict(order_id) do nothing;
 end if;
 select * into g from public.test_gardapay_invoices where order_id=item.id;
 if not found then return null; end if;
 return jsonb_build_object('amount',g.amount,'gateway_id',g.gateway_id);
end; $$;

create function public.apply_test_gardapay(p_order uuid,p_gateway uuid,p_amount integer,p_state text,p_created bigint,p_expires bigint,p_transaction text,p_paid bigint,p_ts bigint,p_sig text) returns text
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); item public.test_orders%rowtype; g public.test_gardapay_invoices%rowtype;
begin
 if actor is null or not exists(select 1 from auth.users u where u.id=actor and u.email_confirmed_at is not null) then raise exception 'Verified account required'; end if;
 if p_order is null or p_gateway is null or p_amount is null or p_state is null or p_state not in ('pending','expired','paid') or p_created is null or p_expires is null or p_created<0 or p_expires-p_created<>900000 then raise exception 'Invalid gateway invoice'; end if;
 if p_state='paid' then
  if p_transaction is null or p_transaction !~ '^SIM-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or p_paid is null or p_paid<p_created or p_paid>p_expires then raise exception 'Invalid gateway receipt'; end if;
 elsif p_transaction is not null or p_paid is not null then raise exception 'Unexpected receipt'; end if;
 if not droply_private.valid_referral_proof(concat_ws('|','gardapay-apply-v1',actor::text,p_order::text,p_gateway::text,p_amount::text,p_state,p_created::text,p_expires::text,coalesce(p_transaction,'-'),coalesce(p_paid::text,'-'),p_ts::text),p_ts,p_sig) then raise exception 'Invalid server proof'; end if;
 select * into item from public.test_orders where id=p_order and buyer_id=actor for update;
 if not found or item.payment_method<>'qris' then return null; end if;
 select * into g from public.test_gardapay_invoices where order_id=item.id for update;
 if not found or item.total<>p_amount or g.amount<>p_amount or (g.gateway_id is not null and (g.gateway_id<>p_gateway or g.gateway_created_ms<>p_created or g.gateway_expires_ms<>p_expires)) then raise exception 'Gateway binding mismatch'; end if;
 if item.status='test_cancelled' then return 'cancelled'; end if;
 if g.gateway_status='paid' then
  if item.status<>'test_paid' then raise exception 'Unexpected paid state'; end if;
  if p_state='paid' and (g.transaction_id<>p_transaction or g.paid_ms<>p_paid) then raise exception 'Receipt mismatch'; end if;
  return 'paid';
 end if;
 if g.gateway_status='expired' then
  if p_state='paid' then raise exception 'Unexpected late receipt'; end if;
  return 'expired';
 end if;
 if item.status<>'test_pending' then raise exception 'Unexpected order state'; end if;
 update public.test_gardapay_invoices set gateway_id=p_gateway,gateway_created_ms=p_created,gateway_expires_ms=p_expires,gateway_status=p_state,transaction_id=p_transaction,paid_ms=p_paid where order_id=item.id;
 if p_state='paid' then
  insert into public.test_payment_events(order_id,confirmed_by) values(item.id,null);
  if item.affiliate_id is not null and item.affiliate_id<>item.buyer_id and exists(
   select 1 from public.profiles p join public.affiliate_applications a on a.user_id=p.id
   where p.id=item.affiliate_id and p.role='affiliate' and a.status='approved'
  ) then
   insert into public.test_commissions(order_id,affiliate_id,product_name,amount) values(item.id,item.affiliate_id,item.product_name,item.estimated_commission);
  end if;
  update public.test_orders set status='test_paid' where id=item.id;
 end if;
 return p_state;
end; $$;

-- Keep prior local simulator and historical records, but prohibit conflicting settlement routes.
create or replace function public.create_test_qris_invoice(p_order uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); item public.test_orders%rowtype; invoice public.test_qris_invoices%rowtype;
begin
 if actor is null or not exists(select 1 from auth.users u where u.id=actor and u.email_confirmed_at is not null) then raise exception 'Verified account required'; end if;
 select * into item from public.test_orders where id=p_order and buyer_id=actor for update;
 if not found or item.payment_method<>'qris' or item.status<>'test_pending' then return null; end if;
 if exists(select 1 from public.test_gardapay_invoices g where g.order_id=item.id) then return null; end if;
 insert into public.test_qris_invoices(order_id,amount,expires_at) values(item.id,item.total,now()+interval '15 minutes') on conflict(order_id) do nothing;
 select * into invoice from public.test_qris_invoices where order_id=item.id;
 return jsonb_build_object('success',true,'data',jsonb_build_object('qris_url','/account/transactions/'||item.id::text,'amount',invoice.amount,'expires_at',invoice.expires_at,'expires_in','15 menit'));
end; $$;
create or replace function public.confirm_test_payment(p_order uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); item public.test_orders%rowtype;
begin
 if actor is null or not exists(select 1 from public.profiles p where p.id=actor and p.role='admin' and (select auth.jwt()->>'aal')='aal2') then raise exception 'Admin required'; end if;
 select * into item from public.test_orders o where o.id=p_order for update;
 if not found then return false; end if;
 if exists(select 1 from public.test_gardapay_invoices g where g.order_id=p_order) then return false; end if;
 if exists(select 1 from public.test_qris_invoices q where q.order_id=p_order) then return false; end if;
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
create or replace function public.cancel_test_order(p_order uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare item public.test_orders%rowtype;
begin
 select * into item from public.test_orders where id=p_order and buyer_id=auth.uid() for update;
 if not found or item.status<>'test_pending' or exists(select 1 from public.test_qris_invoices q where q.order_id=p_order and q.transaction_id is not null) then return false; end if;
 if exists(select 1 from public.test_gardapay_invoices g where g.order_id=p_order and g.gateway_status<>'expired') then return false; end if;
 update public.test_orders set status='test_cancelled',cancelled_at=now() where id=item.id;
 return true;
end; $$;
revoke all on function public.my_test_payment_route(uuid),public.reserve_test_gardapay(uuid,bigint,text),public.apply_test_gardapay(uuid,uuid,integer,text,bigint,bigint,text,bigint,bigint,text) from public,anon,authenticated;
grant execute on function public.my_test_payment_route(uuid),public.reserve_test_gardapay(uuid,bigint,text),public.apply_test_gardapay(uuid,uuid,integer,text,bigint,bigint,text,bigint,bigint,text) to authenticated;
commit;
