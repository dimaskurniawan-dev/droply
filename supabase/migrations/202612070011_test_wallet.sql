begin;
-- Simulation only. Credits snapshot released commissions; source order deletion must not
-- silently erase a released credit. No real bank details, money or payout integration.
create table public.test_wallet_credits (
 order_id uuid primary key,
 affiliate_id uuid not null references public.profiles(id) on delete cascade,
 product_name text not null,
 amount integer not null check(amount>=0),
 released_at timestamptz not null default now(),
 released_by uuid references public.profiles(id) on delete set null
);
create index test_wallet_credits_partner_idx on public.test_wallet_credits(affiliate_id,released_at desc);
create table public.test_withdrawals (
 id uuid primary key default gen_random_uuid(),
 affiliate_id uuid not null references public.profiles(id) on delete cascade,
 request_id uuid not null,
 amount integer not null check(amount between 1000 and 100000000),
 status text not null default 'requested' check(status in ('requested','completed','rejected')),
 created_at timestamptz not null default now(),
 reviewed_at timestamptz,
 reviewed_by uuid references public.profiles(id) on delete set null,
 unique(affiliate_id,request_id),
 check((status='requested')=(reviewed_at is null))
);
create index test_withdrawals_partner_idx on public.test_withdrawals(affiliate_id,created_at desc);
create index test_withdrawals_queue_idx on public.test_withdrawals(status,created_at);
alter table public.test_wallet_credits enable row level security;
alter table public.test_withdrawals enable row level security;
revoke all on public.test_wallet_credits,public.test_withdrawals from public,anon,authenticated;

-- Internal helper only. Reservation is a debit at request; rejection reverses it.
create function public.test_wallet_totals(p_partner uuid) returns jsonb
language sql stable security definer set search_path='' as $$
 with credit as (select coalesce(sum(amount),0) as released from public.test_wallet_credits where affiliate_id=p_partner),
 pending as (select coalesce(sum(c.amount),0) as held from public.test_commissions c where c.affiliate_id=p_partner and not exists(select 1 from public.test_wallet_credits w where w.order_id=c.order_id)),
 debit as (select coalesce(sum(amount) filter(where status='requested'),0) as reserved,coalesce(sum(amount) filter(where status='completed'),0) as completed from public.test_withdrawals where affiliate_id=p_partner)
 select jsonb_build_object('held',held,'released',released,'reserved',reserved,'completed',completed,'available',released-reserved-completed) from credit,pending,debit;
$$;

create function public.my_test_wallet() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid(); result jsonb;
begin
 if actor is null or not exists(select 1 from public.profiles p join public.affiliate_applications a on a.user_id=p.id where p.id=actor and p.role='affiliate' and a.status='approved') then raise exception 'Affiliate required'; end if;
 with requests as (
 select id,amount,status,created_at,reviewed_at from public.test_withdrawals where affiliate_id=actor order by created_at desc,id desc limit 100
 ), events as (
 select w.order_id as id,'credit'::text as kind,w.product_name as label,w.amount::bigint as delta,w.released_at as at from public.test_wallet_credits w where w.affiliate_id=actor
 union all select w.id,'reserve','Pengajuan pencairan uji',-w.amount::bigint,w.created_at from public.test_withdrawals w where w.affiliate_id=actor
 union all select w.id,'refund','Pengembalian saldo uji',w.amount::bigint,w.reviewed_at from public.test_withdrawals w where w.affiliate_id=actor and w.status='rejected'
 union all select w.id,'complete','Pencairan uji selesai',0::bigint,w.reviewed_at from public.test_withdrawals w where w.affiliate_id=actor and w.status='completed'
 ), recent as (select * from events order by at desc,id,kind limit 100)
 select public.test_wallet_totals(actor)||jsonb_build_object(
 'requests',coalesce((select jsonb_agg(to_jsonb(r) order by r.created_at desc,r.id desc) from requests r),'[]'::jsonb),
 'events',coalesce((select jsonb_agg(to_jsonb(e) order by e.at desc,e.id,e.kind) from recent e),'[]'::jsonb)
 ) into result;
 return result;
end; $$;

create function public.release_test_commission(p_order uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); partner uuid; item public.test_commissions%rowtype;
begin
 if actor is null or not exists(select 1 from public.profiles where id=actor and role='admin') then raise exception 'Admin required'; end if;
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

create function public.request_test_withdrawal(p_request uuid,p_amount integer) returns uuid
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); previous public.test_withdrawals%rowtype; available bigint; result uuid;
begin
 if actor is null or p_request is null or p_amount is null or p_amount not between 1000 and 100000000 then raise exception 'Invalid withdrawal'; end if;
 perform 1 from public.profiles p where p.id=actor and p.role='affiliate' for update;
 if not found or not exists(select 1 from public.affiliate_applications a where a.user_id=actor and a.status='approved') or not exists(select 1 from auth.users u where u.id=actor and u.email_confirmed_at is not null) then raise exception 'Affiliate required'; end if;
 select * into previous from public.test_withdrawals w where w.affiliate_id=actor and w.request_id=p_request;
 if found then
  if previous.amount<>p_amount then raise exception 'Request mismatch'; end if;
  return previous.id;
 end if;
 if (select count(*) from public.test_withdrawals w where w.affiliate_id=actor and w.created_at>=now()-interval '24 hours')>=30 then raise exception 'Withdrawal limit'; end if;
 available:=(public.test_wallet_totals(actor)->>'available')::bigint;
 if available<p_amount then raise exception 'Insufficient test balance'; end if;
 insert into public.test_withdrawals(affiliate_id,request_id,amount) values(actor,p_request,p_amount) returning id into result;
 return result;
end; $$;

create function public.review_test_withdrawal(p_id uuid,p_approve boolean) returns boolean
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); partner uuid; item public.test_withdrawals%rowtype; target text;
begin
 if actor is null or p_approve is null or not exists(select 1 from public.profiles where id=actor and role='admin') then raise exception 'Admin required'; end if;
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

create function public.admin_test_wallet_queue() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if auth.uid() is null or not exists(select 1 from public.profiles where id=auth.uid() and role='admin') then raise exception 'Admin required'; end if;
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
revoke all on function public.test_wallet_totals(uuid),public.my_test_wallet(),public.release_test_commission(uuid),public.request_test_withdrawal(uuid,integer),public.review_test_withdrawal(uuid,boolean),public.admin_test_wallet_queue() from public,anon,authenticated;
grant execute on function public.my_test_wallet(),public.release_test_commission(uuid),public.request_test_withdrawal(uuid,integer),public.review_test_withdrawal(uuid,boolean),public.admin_test_wallet_queue() to authenticated;
commit;
