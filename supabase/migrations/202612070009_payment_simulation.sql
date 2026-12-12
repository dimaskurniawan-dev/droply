begin;
alter table public.test_orders drop constraint test_orders_status_check;
alter table public.test_orders add constraint test_orders_status_check check(status in ('test_pending','test_cancelled','test_paid'));
create table public.test_payment_events (
 order_id uuid primary key references public.test_orders(id) on delete cascade,
 confirmed_by uuid references public.profiles(id) on delete set null,
 confirmed_at timestamptz not null default now()
);
create table public.test_commissions (
 order_id uuid primary key references public.test_orders(id) on delete cascade,
 affiliate_id uuid not null references public.profiles(id) on delete cascade,
 product_name text not null,
 amount integer not null check(amount>=0),
 created_at timestamptz not null default now()
);
create index test_commissions_affiliate_time_idx on public.test_commissions(affiliate_id,created_at desc);
alter table public.test_payment_events enable row level security;
alter table public.test_commissions enable row level security;
revoke all on public.test_payment_events,public.test_commissions from public,anon,authenticated;
grant select(order_id,product_name,amount,created_at) on public.test_commissions to authenticated;
create policy "Read own simulated commissions" on public.test_commissions for select to authenticated
using (affiliate_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='affiliate'));

-- No gateway or real payment authority. Only an authenticated administrator can run this simulator.
create function public.confirm_test_payment(p_order uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); item public.test_orders%rowtype;
begin
 if actor is null or not exists(select 1 from public.profiles p where p.id=actor and p.role='admin') then raise exception 'Admin required'; end if;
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

create function public.my_test_commission_daily()
returns table(day date,amount bigint,sales bigint)
language sql stable security definer set search_path='' as $$
 select (c.created_at at time zone 'Asia/Jakarta')::date,sum(c.amount),count(*)
 from public.test_commissions c
 where c.affiliate_id=auth.uid() and exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='affiliate')
 and (c.created_at at time zone 'Asia/Jakarta')::date between (now() at time zone 'Asia/Jakarta')::date-29 and (now() at time zone 'Asia/Jakarta')::date
 group by 1 order by 1
$$;
revoke all on function public.confirm_test_payment(uuid),public.my_test_commission_daily() from public,anon,authenticated;
grant execute on function public.confirm_test_payment(uuid),public.my_test_commission_daily() to authenticated;
commit;
