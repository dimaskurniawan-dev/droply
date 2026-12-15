begin;
-- All existing GardaPay sandbox records were created against the local instance.
alter table public.test_gardapay_invoices add column gateway_origin text not null default 'http://127.0.0.1:3001';
alter table public.test_gardapay_invoices alter column gateway_origin drop default;
alter table public.test_gardapay_invoices add constraint test_gardapay_origin_allowed check (gateway_origin in ('http://127.0.0.1:3001','https://pay.zettaz.my.id'));
create function public.reserve_test_gardapay_v2(p_order uuid,p_origin text,p_ts bigint,p_sig text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); item public.test_orders%rowtype; g public.test_gardapay_invoices%rowtype;
begin
 if actor is null or not exists(select 1 from auth.users u where u.id=actor and u.email_confirmed_at is not null) then raise exception 'Verified account required'; end if;
 if p_order is null or p_origin is null or p_origin not in ('http://127.0.0.1:3001','https://pay.zettaz.my.id') or not droply_private.valid_referral_proof(concat_ws('|','gardapay-reserve-v2',actor::text,p_order::text,p_origin,p_ts::text),p_ts,p_sig) then raise exception 'Invalid server proof'; end if;
 select * into item from public.test_orders where id=p_order and buyer_id=actor for update;
 if not found or item.payment_method<>'qris' or item.status not in ('test_pending','test_paid') then return null; end if;
 if exists(select 1 from public.test_qris_invoices q where q.order_id=item.id) then return null; end if;
 if item.status='test_pending' then
  insert into public.test_gardapay_invoices(order_id,amount,gateway_origin) values(item.id,item.total,p_origin) on conflict(order_id) do nothing;
 end if;
 select * into g from public.test_gardapay_invoices where order_id=item.id;
 if not found or g.gateway_origin<>p_origin then return null; end if;
 return jsonb_build_object('amount',g.amount,'gateway_id',g.gateway_id);
end; $$;
create function public.apply_test_gardapay_v2(p_order uuid,p_origin text,p_gateway uuid,p_amount integer,p_state text,p_created bigint,p_expires bigint,p_transaction text,p_paid bigint,p_ts bigint,p_sig text) returns text
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); item public.test_orders%rowtype; g public.test_gardapay_invoices%rowtype;
begin
 if actor is null or not exists(select 1 from auth.users u where u.id=actor and u.email_confirmed_at is not null) then raise exception 'Verified account required'; end if;
 if p_origin is null or p_origin not in ('http://127.0.0.1:3001','https://pay.zettaz.my.id') or p_order is null or p_gateway is null or p_amount is null or p_state is null or p_state not in ('pending','expired','paid') or p_created is null or p_expires is null or p_created<0 or p_expires-p_created<>900000 then raise exception 'Invalid gateway invoice'; end if;
 if p_state='paid' then
  if p_transaction is null or p_transaction !~ '^SIM-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or p_paid is null or p_paid<p_created or p_paid>p_expires then raise exception 'Invalid gateway receipt'; end if;
 elsif p_transaction is not null or p_paid is not null then raise exception 'Unexpected receipt'; end if;
 if not droply_private.valid_referral_proof(concat_ws('|','gardapay-apply-v2',actor::text,p_order::text,p_origin,p_gateway::text,p_amount::text,p_state,p_created::text,p_expires::text,coalesce(p_transaction,'-'),coalesce(p_paid::text,'-'),p_ts::text),p_ts,p_sig) then raise exception 'Invalid server proof'; end if;
 select * into item from public.test_orders where id=p_order and buyer_id=actor for update;
 if not found or item.payment_method<>'qris' then return null; end if;
 select * into g from public.test_gardapay_invoices where order_id=item.id for update;
 if not found or g.gateway_origin<>p_origin or item.total<>p_amount or g.amount<>p_amount or (g.gateway_id is not null and (g.gateway_id<>p_gateway or g.gateway_created_ms<>p_created or g.gateway_expires_ms<>p_expires)) then raise exception 'Gateway binding mismatch'; end if;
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
create function public.receive_test_gardapay_webhook_v2(p_event uuid,p_order uuid,p_origin text,p_gateway uuid,p_amount integer,p_created bigint,p_expires bigint,p_transaction text,p_paid bigint,p_ts bigint,p_sig text) returns boolean
language plpgsql security definer set search_path='' as $$
declare item public.test_orders%rowtype; g public.test_gardapay_invoices%rowtype; e public.test_gardapay_webhook_events%rowtype;
begin
 if p_origin is null or p_origin not in ('http://127.0.0.1:3001','https://pay.zettaz.my.id') or p_event is null or p_order is null or p_gateway is null or p_amount is null or p_amount<1000 or p_created is null or p_created<0 or p_expires is null or p_expires-p_created<>900000 or p_transaction is null or p_transaction !~ '^SIM-[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' or p_paid is null or p_paid<p_created or p_paid>p_expires then raise exception 'Invalid sandbox event'; end if;
 if not droply_private.valid_referral_proof(concat_ws('|','gardapay-webhook-v2',p_event::text,p_order::text,p_origin,p_gateway::text,p_amount::text,p_created::text,p_expires::text,p_transaction,p_paid::text,p_ts::text),p_ts,p_sig) then raise exception 'Invalid server proof'; end if;
 -- Same order-first lock as buyer polling. A webhook may arrive before the invoice ID is bound.
 select * into item from public.test_orders where id=p_order for update;
 if not found or item.payment_method<>'qris' then return false; end if;
 select * into g from public.test_gardapay_invoices where order_id=item.id for update;
 if not found or g.gateway_origin<>p_origin or item.total<>p_amount or g.amount<>p_amount or (g.gateway_id is not null and (g.gateway_id<>p_gateway or g.gateway_created_ms<>p_created or g.gateway_expires_ms<>p_expires)) then raise exception 'Gateway binding mismatch'; end if;
 select * into e from public.test_gardapay_webhook_events where event_id=p_event;
 if found then
  if e.order_id<>p_order or e.gateway_id<>p_gateway or e.transaction_id<>p_transaction or g.gateway_status<>'paid' or item.status<>'test_paid' then raise exception 'Event mismatch'; end if;
  return true;
 end if;
 if g.gateway_status='paid' then
  if item.status<>'test_paid' or g.transaction_id<>p_transaction or g.paid_ms<>p_paid then raise exception 'Receipt mismatch'; end if;
 elsif item.status='test_pending' and g.gateway_status in ('reserved','pending') then
  update public.test_gardapay_invoices set gateway_id=p_gateway,gateway_created_ms=p_created,gateway_expires_ms=p_expires,gateway_status='paid',transaction_id=p_transaction,paid_ms=p_paid where order_id=item.id;
  insert into public.test_payment_events(order_id,confirmed_by) values(item.id,null);
  if item.affiliate_id is not null and item.affiliate_id<>item.buyer_id and exists(
   select 1 from public.profiles p join public.affiliate_applications a on a.user_id=p.id
   where p.id=item.affiliate_id and p.role='affiliate' and a.status='approved'
  ) then
   insert into public.test_commissions(order_id,affiliate_id,product_name,amount) values(item.id,item.affiliate_id,item.product_name,item.estimated_commission);
  end if;
  update public.test_orders set status='test_paid' where id=item.id;
 else
  return false;
 end if;
 insert into public.test_gardapay_webhook_events(event_id,order_id,gateway_id,transaction_id) values(p_event,p_order,p_gateway,p_transaction);
 return true;
end; $$;
-- Retire proof versions without instance binding.
revoke all on function public.reserve_test_gardapay(uuid,bigint,text),public.apply_test_gardapay(uuid,uuid,integer,text,bigint,bigint,text,bigint,bigint,text),public.receive_test_gardapay_webhook(uuid,uuid,uuid,integer,bigint,bigint,text,bigint,bigint,text) from public,anon,authenticated;
revoke all on function public.reserve_test_gardapay_v2(uuid,text,bigint,text),public.apply_test_gardapay_v2(uuid,text,uuid,integer,text,bigint,bigint,text,bigint,bigint,text),public.receive_test_gardapay_webhook_v2(uuid,uuid,text,uuid,integer,bigint,bigint,text,bigint,bigint,text) from public,anon,authenticated;
grant execute on function public.reserve_test_gardapay_v2(uuid,text,bigint,text),public.apply_test_gardapay_v2(uuid,text,uuid,integer,text,bigint,bigint,text,bigint,bigint,text) to authenticated;
grant execute on function public.receive_test_gardapay_webhook_v2(uuid,uuid,text,uuid,integer,bigint,bigint,text,bigint,bigint,text) to anon;
commit;
