begin;
create table public.referral_visits (
 id uuid primary key default gen_random_uuid(),
 affiliate_id uuid not null references public.profiles(id) on delete cascade,
 product_id uuid references public.products(id) on delete cascade,
 visitor_id uuid not null,
 visited_at timestamptz not null default now(),
 visit_day date not null default ((now() at time zone 'Asia/Jakarta')::date),
 constraint referral_daily_unique unique nulls not distinct (affiliate_id, product_id, visitor_id, visit_day)
);
create index referral_visits_partner_time_idx on public.referral_visits(affiliate_id, visited_at desc);
alter table public.referral_visits enable row level security;
revoke all on table public.referral_visits from public, anon, authenticated;

-- Public entry point records indicative browser visits, never money or entitlements.
-- No IP address, user agent, email or identity is collected by this function.
create function public.record_referral_visit(p_code text,p_product uuid,p_visitor uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare partner uuid; visit uuid; local_day date := (now() at time zone 'Asia/Jakarta')::date;
begin
 if p_code is null or p_code !~ '^[a-f0-9]{32}$' or p_visitor is null then return null; end if;
 select a.user_id into partner from public.affiliate_applications a
 join public.profiles p on p.id=a.user_id
 where a.referral_code=p_code and a.status='approved' and p.role='affiliate';
 if partner is null or partner=auth.uid() then return null; end if;
 if p_product is not null and not exists(select 1 from public.published_catalog() c where c.id=p_product) then return null; end if;
 insert into public.referral_visits(affiliate_id,product_id,visitor_id,visit_day)
 values(partner,p_product,p_visitor,local_day)
 on conflict on constraint referral_daily_unique do nothing
 returning id into visit;
 if visit is null then
  select v.id into visit from public.referral_visits v
  where v.affiliate_id=partner and v.product_id is not distinct from p_product
   and v.visitor_id=p_visitor and v.visit_day=local_day;
 end if;
 return visit;
end;
$$;

create function public.my_referral_daily()
returns table(day date,visits bigint) language sql stable security definer set search_path = '' as $$
 select v.visit_day,count(*) from public.referral_visits v
 where v.affiliate_id=auth.uid()
 and exists(select 1 from public.profiles p join public.affiliate_applications a on a.user_id=p.id
 where p.id=auth.uid() and p.role='affiliate' and a.status='approved')
 and v.visit_day between (now() at time zone 'Asia/Jakarta')::date-29 and (now() at time zone 'Asia/Jakarta')::date
 group by v.visit_day order by v.visit_day;
$$;
revoke all on function public.record_referral_visit(text,uuid,uuid),public.my_referral_daily() from public,anon,authenticated;
grant execute on function public.record_referral_visit(text,uuid,uuid) to anon,authenticated;
grant execute on function public.my_referral_daily() to authenticated;
commit;
