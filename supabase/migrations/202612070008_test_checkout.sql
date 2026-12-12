begin;
-- Deliberately separate from any future production payment/order ledger.
create table public.test_orders (
 id uuid primary key default gen_random_uuid(),
 buyer_id uuid not null references public.profiles(id) on delete cascade,
 request_id uuid not null,
 product_id uuid not null references public.products(id),
 product_name text not null,
 list_price integer not null check (list_price >= 1000),
 total integer not null check (total >= 1000 and total <= list_price),
 currency text not null default 'IDR' check (currency='IDR'),
 payment_method text not null check (payment_method in ('qris','va','wallet')),
 status text not null default 'test_pending' check (status in ('test_pending','test_cancelled')),
 affiliate_id uuid references public.profiles(id) on delete set null,
 commission_percent integer not null check (commission_percent between 0 and 100),
 estimated_commission integer not null check (estimated_commission between 0 and total),
 created_at timestamptz not null default now(),
 cancelled_at timestamptz,
 unique(buyer_id,request_id)
);
create index test_orders_buyer_time_idx on public.test_orders(buyer_id,created_at desc);
create index test_orders_time_idx on public.test_orders(created_at desc,id);
alter table public.test_orders enable row level security;
revoke all on public.test_orders from public,anon,authenticated;
grant select(id,buyer_id,product_id,product_name,list_price,total,currency,payment_method,status,created_at,cancelled_at) on public.test_orders to authenticated;
create policy "Read own test orders" on public.test_orders for select to authenticated using (buyer_id=(select auth.uid()));

create function public.create_test_order(p_product uuid,p_request uuid,p_method text,p_expected_total integer,p_visit uuid,p_visitor uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare
 actor uuid:=auth.uid();
 item public.products%rowtype;
 existing public.test_orders%rowtype;
 partner uuid;
 amount integer;
 rate integer:=0;
 result_id uuid;
begin
 if actor is null or p_product is null or p_request is null or p_expected_total is null
 or p_method is null or p_method not in ('qris','va','wallet') then raise exception 'Invalid test order'; end if;
 -- Serialize requests per buyer (including retries and daily limit).
 perform 1 from public.profiles p where p.id=actor for update;
 if not found or not exists(select 1 from auth.users u where u.id=actor and u.email_confirmed_at is not null) then raise exception 'Verified account required'; end if;
 select * into existing from public.test_orders o where o.buyer_id=actor and o.request_id=p_request;
 if found then
   if existing.product_id<>p_product or existing.payment_method<>p_method or existing.total<>p_expected_total then raise exception 'Request mismatch'; end if;
   return existing.id;
 end if;
 if (select count(*) from public.test_orders o where o.buyer_id=actor and o.created_at>=now()-interval '24 hours')>=30 then raise exception 'Test order limit'; end if;
 select * into item from public.products p where p.id=p_product and p.status='published' for share;
 if not found or item.thumbnail_path is null or item.file_path is null
 or not exists(select 1 from storage.objects o where o.bucket_id='product-images' and o.name=item.thumbnail_path)
 or not exists(select 1 from storage.objects o where o.bucket_id='product-files' and o.name=item.file_path) then raise exception 'Product unavailable'; end if;
 amount:=coalesce(item.sale_price,item.price);
 if amount<>p_expected_total then raise exception 'Price changed'; end if;
 if p_visit is not null and p_visitor is not null then
  select v.affiliate_id into partner from public.referral_visits v
   join public.profiles p on p.id=v.affiliate_id
   join public.affiliate_applications a on a.user_id=p.id
   where v.id=p_visit and v.visitor_id=p_visitor and v.affiliate_id<>actor
   and v.visited_at>=now()-interval '7 days' and v.visited_at<=now()
   and (v.product_id is null or v.product_id=p_product)
   and p.role='affiliate' and a.status='approved';
 end if;
 if partner is not null then rate:=item.commission_percent; end if;
 insert into public.test_orders(buyer_id,request_id,product_id,product_name,list_price,total,payment_method,affiliate_id,commission_percent,estimated_commission)
 values(actor,p_request,item.id,item.name,item.price,amount,p_method,partner,rate,floor(amount::numeric*rate/100)::integer)
 returning id into result_id;
 return result_id;
end; $$;

create function public.cancel_test_order(p_order uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 update public.test_orders set status='test_cancelled',cancelled_at=now()
 where id=p_order and buyer_id=auth.uid() and status='test_pending';
 return found;
end; $$;

create function public.admin_test_orders()
returns table(id uuid,buyer_name text,product_name text,total integer,payment_method text,status text,created_at timestamptz,affiliate_name text,commission_percent integer,estimated_commission integer)
language sql stable security definer set search_path='' as $$
 select o.id,b.display_name,o.product_name,o.total,o.payment_method,o.status,o.created_at,a.display_name,o.commission_percent,o.estimated_commission
 from public.test_orders o join public.profiles b on b.id=o.buyer_id left join public.profiles a on a.id=o.affiliate_id
 where exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')
$$;
revoke all on function public.create_test_order(uuid,uuid,text,integer,uuid,uuid),public.cancel_test_order(uuid),public.admin_test_orders() from public,anon,authenticated;
grant execute on function public.create_test_order(uuid,uuid,text,integer,uuid,uuid),public.cancel_test_order(uuid),public.admin_test_orders() to authenticated;
commit;
