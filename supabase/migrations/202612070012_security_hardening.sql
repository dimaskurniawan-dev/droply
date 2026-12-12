begin;
-- Phase 1: audit successful state changes without logging credentials or raw personal content.
create table public.security_audit_events (
 id bigint generated always as identity primary key,
 occurred_at timestamptz not null default clock_timestamp(),
 actor_id uuid,
 source text not null,
 target_id uuid not null,
 operation text not null check(operation in ('INSERT','UPDATE','DELETE')),
 details jsonb not null default '{}'::jsonb
);
create index security_audit_time_idx on public.security_audit_events(occurred_at desc,id desc);
alter table public.security_audit_events enable row level security;
revoke all on public.security_audit_events from public,anon,authenticated;
revoke all on sequence public.security_audit_events_id_seq from public,anon,authenticated;

create function public.capture_droply_audit() returns trigger
language plpgsql security definer set search_path='' as $$
declare before_row jsonb:='{}'::jsonb; after_row jsonb:='{}'::jsonb; target uuid; detail jsonb;
begin
 if tg_op<>'INSERT' then before_row:=to_jsonb(old); end if;
 if tg_op<>'DELETE' then after_row:=to_jsonb(new); end if;
 case tg_table_name
 when 'profiles' then
  if before_row->'role' is not distinct from after_row->'role' then return new; end if;
  target:=(after_row->>'id')::uuid;
  detail:=jsonb_build_object('previous_role',before_row->'role','role',after_row->'role');
 when 'products' then
  target:=coalesce(after_row->>'id',before_row->>'id')::uuid;
  detail:=jsonb_build_object('previous_status',before_row->'status','status',after_row->'status','previous_price',before_row->'price','price',after_row->'price','previous_sale_price',before_row->'sale_price','sale_price',after_row->'sale_price','previous_rate',before_row->'commission_percent','rate',after_row->'commission_percent','assets_changed',before_row->'thumbnail_path' is distinct from after_row->'thumbnail_path' or before_row->'file_path' is distinct from after_row->'file_path');
 when 'affiliate_applications' then
  if before_row->'status' is not distinct from after_row->'status' then return new; end if;
  target:=(after_row->>'user_id')::uuid;
  detail:=jsonb_build_object('previous_status',before_row->'status','status',after_row->'status');
 when 'test_orders' then
  if tg_op='UPDATE' and before_row->'status' is not distinct from after_row->'status' then return new; end if;
  target:=(after_row->>'id')::uuid;
  detail:=jsonb_build_object('previous_status',before_row->'status','status',after_row->'status','amount',after_row->'total');
 when 'test_wallet_credits' then
  target:=(after_row->>'order_id')::uuid;
  detail:=jsonb_build_object('amount',after_row->'amount','status','released');
 when 'test_withdrawals' then
  if tg_op='UPDATE' and before_row->'status' is not distinct from after_row->'status' then return new; end if;
  target:=(after_row->>'id')::uuid;
  detail:=jsonb_build_object('previous_status',before_row->'status','status',after_row->'status','amount',after_row->'amount');
 else raise exception 'Unsupported audit source';
 end case;
 insert into public.security_audit_events(actor_id,source,target_id,operation,details)
 values(auth.uid(),tg_table_name,target,tg_op,jsonb_strip_nulls(detail));
 if tg_op='DELETE' then return old; end if;
 return new;
end; $$;
revoke all on function public.capture_droply_audit() from public,anon,authenticated;
create trigger droply_audit_profile_role after update of role on public.profiles for each row execute function public.capture_droply_audit();
create trigger droply_audit_product after insert or update or delete on public.products for each row execute function public.capture_droply_audit();
create trigger droply_audit_application after insert or update of status on public.affiliate_applications for each row execute function public.capture_droply_audit();
create trigger droply_audit_order after insert or update of status on public.test_orders for each row execute function public.capture_droply_audit();
create trigger droply_audit_credit after insert on public.test_wallet_credits for each row execute function public.capture_droply_audit();
create trigger droply_audit_withdrawal after insert or update of status on public.test_withdrawals for each row execute function public.capture_droply_audit();

create function public.admin_security_audit(p_limit integer default 100)
returns table(id bigint,occurred_at timestamptz,actor_id uuid,source text,target_id uuid,operation text,details jsonb)
language plpgsql stable security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin') then raise exception 'Admin required'; end if;
 return query select a.id,a.occurred_at,a.actor_id,a.source,a.target_id,a.operation,a.details
 from public.security_audit_events a order by a.occurred_at desc,a.id desc limit least(200,greatest(1,coalesce(p_limit,100)));
end; $$;
revoke all on function public.admin_security_audit(integer) from public,anon,authenticated;
grant execute on function public.admin_security_audit(integer) to authenticated;

-- Bounds one visitor identifier; not a defense against distributed or rotated identifiers.
create index referral_visits_visitor_day_idx on public.referral_visits(visitor_id,visit_day);
create or replace function public.record_referral_visit(p_code text,p_product uuid,p_visitor uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare partner uuid; visit uuid; local_day date := (now() at time zone 'Asia/Jakarta')::date;
begin
 if p_code is null or p_code !~ '^[a-f0-9]{32}$' or p_visitor is null then return null; end if;
 select a.user_id into partner from public.affiliate_applications a
 join public.profiles p on p.id=a.user_id
 where a.referral_code=p_code and a.status='approved' and p.role='affiliate';
 if partner is null or partner=auth.uid() then return null; end if;
 if p_product is not null and not exists(select 1 from public.published_catalog() c where c.id=p_product) then return null; end if;
 -- Serialize by visitor to bound repeated use of the same identifier.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('droply-referral:'||p_visitor::text,0));
 select v.id into visit from public.referral_visits v
 where v.affiliate_id=partner and v.product_id is not distinct from p_product
 and v.visitor_id=p_visitor and v.visit_day=local_day;
 if visit is not null then return visit; end if;
 if (select count(*) from public.referral_visits v where v.visitor_id=p_visitor and v.visit_day=local_day)>=60 then return null; end if;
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

-- Keep sensitive helper functions closed, including after CREATE OR REPLACE.
revoke all on function public.record_referral_visit(text,uuid,uuid) from public,anon,authenticated;
grant execute on function public.record_referral_visit(text,uuid,uuid) to anon,authenticated;
revoke all on function public.test_wallet_totals(uuid) from public,anon,authenticated;
commit;
