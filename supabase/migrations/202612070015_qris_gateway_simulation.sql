begin;
-- Simulation only. No external payment credentials, network calls or production entitlements.
create table public.test_qris_invoices (
 order_id uuid primary key references public.test_orders(id) on delete cascade,
 amount integer not null check(amount>=1000),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null,
 transaction_id uuid unique,
 received_at timestamptz,
 signal_by uuid references public.profiles(id) on delete set null,
 settled_at timestamptz,
 check(expires_at>created_at),
 check((transaction_id is null)=(received_at is null)),
 check(received_at is null or (received_at>=created_at and received_at<=expires_at)),
 check(settled_at is null or (received_at is not null and settled_at>=received_at))
);
alter table public.test_qris_invoices enable row level security;
revoke all on public.test_qris_invoices from public,anon,authenticated;

create function public.create_test_qris_invoice(p_order uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); item public.test_orders%rowtype; invoice public.test_qris_invoices%rowtype;
begin
 if actor is null or not exists(select 1 from auth.users u where u.id=actor and u.email_confirmed_at is not null) then raise exception 'Verified account required'; end if;
 select * into item from public.test_orders where id=p_order and buyer_id=actor for update;
 if not found or item.payment_method<>'qris' or item.status<>'test_pending' then return null; end if;
 insert into public.test_qris_invoices(order_id,amount,expires_at) values(item.id,item.total,now()+interval '15 minutes') on conflict(order_id) do nothing;
 select * into invoice from public.test_qris_invoices where order_id=item.id;
 return jsonb_build_object('success',true,'data',jsonb_build_object('qris_url','/account/transactions/'||item.id::text,'amount',invoice.amount,'expires_at',invoice.expires_at,'expires_in','15 menit'));
end; $$;

create function public.signal_test_qris_payment(p_order uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); item public.test_orders%rowtype; invoice public.test_qris_invoices%rowtype; receipt_time timestamptz;
begin
 if actor is null or (select auth.jwt()->>'aal') is distinct from 'aal2' or not exists(select 1 from public.profiles p where p.id=actor and p.role='admin') then raise exception 'Admin required'; end if;
 select * into item from public.test_orders where id=p_order for update;
 if not found or item.payment_method<>'qris' or item.status<>'test_pending' then return false; end if;
 select * into invoice from public.test_qris_invoices where order_id=item.id for update;
 if not found or invoice.amount<>item.total then return false; end if;
 if invoice.transaction_id is not null then return true; end if;
 receipt_time:=clock_timestamp();
 if receipt_time>invoice.expires_at then return false; end if;
 update public.test_qris_invoices set transaction_id=gen_random_uuid(),received_at=receipt_time,signal_by=actor where order_id=item.id;
 return true;
end; $$;

create function public.check_test_qris_payment(p_order uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); item public.test_orders%rowtype; invoice public.test_qris_invoices%rowtype;
begin
 if actor is null or not exists(select 1 from auth.users u where u.id=actor and u.email_confirmed_at is not null) then raise exception 'Verified account required'; end if;
 select * into item from public.test_orders where id=p_order and buyer_id=actor for update;
 if not found or item.payment_method<>'qris' then return null; end if;
 select * into invoice from public.test_qris_invoices where order_id=item.id for update;
 if not found then return null; end if;
 if item.status='test_cancelled' then return jsonb_build_object('success',true,'paid',false,'state','cancelled'); end if;
 if invoice.amount<>item.total then raise exception 'Invoice amount mismatch'; end if;
 if invoice.transaction_id is null then
  return jsonb_build_object('success',true,'paid',false,'state',case when clock_timestamp()>invoice.expires_at then 'expired' else 'pending' end);
 end if;
 if invoice.received_at is null or invoice.received_at>invoice.expires_at then raise exception 'Invalid simulated receipt'; end if;
 if item.status='test_pending' then
  -- Same transaction as status update and commission creation, locked by order.
  insert into public.test_payment_events(order_id,confirmed_by) values(item.id,invoice.signal_by);
  if item.affiliate_id is not null and item.affiliate_id<>item.buyer_id and exists(
   select 1 from public.profiles p join public.affiliate_applications a on a.user_id=p.id
   where p.id=item.affiliate_id and p.role='affiliate' and a.status='approved'
  ) then
   insert into public.test_commissions(order_id,affiliate_id,product_name,amount)
   values(item.id,item.affiliate_id,item.product_name,item.estimated_commission);
  end if;
  update public.test_orders set status='test_paid' where id=item.id;
  update public.test_qris_invoices set settled_at=clock_timestamp() where order_id=item.id;
 elsif item.status<>'test_paid' or invoice.settled_at is null then
  raise exception 'Unexpected simulated payment state';
 end if;
 return jsonb_build_object('success',true,'paid',true,'state','paid','transaction',jsonb_build_object(
 'transactionId','SIM-'||invoice.transaction_id::text,'amount',invoice.amount,'status','success',
 'time',to_char(invoice.received_at at time zone 'Asia/Jakarta','YYYY-MM-DD HH24:MI:SS'),'issuer','SIMULATION'));
end; $$;

-- Preserve legacy manual simulator for orders without a QRIS invoice; prevent bypass.
create or replace function public.confirm_test_payment(p_order uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); item public.test_orders%rowtype;
begin
 if actor is null or not exists(select 1 from public.profiles p where p.id=actor and p.role='admin' and (select auth.jwt()->>'aal')='aal2') then raise exception 'Admin required'; end if;
 select * into item from public.test_orders o where o.id=p_order for update;
 if not found then return false; end if;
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
 update public.test_orders set status='test_cancelled',cancelled_at=now() where id=item.id;
 return true;
end; $$;
revoke all on function public.create_test_qris_invoice(uuid),public.signal_test_qris_payment(uuid),public.check_test_qris_payment(uuid),public.confirm_test_payment(uuid),public.cancel_test_order(uuid) from public,anon,authenticated;
grant execute on function public.create_test_qris_invoice(uuid),public.signal_test_qris_payment(uuid),public.check_test_qris_payment(uuid),public.confirm_test_payment(uuid),public.cancel_test_order(uuid) to authenticated;
commit;
