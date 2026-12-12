begin;
-- Test-only, scoped server attestation. Never expose this signing key to a browser.
create extension if not exists pgcrypto with schema extensions;
do $$ begin
 if to_regprocedure('extensions.hmac(bytea,bytea,text)') is null then
  raise exception 'pgcrypto must be available in extensions schema';
 end if;
end $$;
create schema if not exists droply_private;
revoke all on schema droply_private from public,anon,authenticated;
create table droply_private.referral_signing_key (
 singleton boolean primary key default true check(singleton),
 secret text not null check(secret ~ '^[0-9a-f]{64}$')
);
alter table droply_private.referral_signing_key enable row level security;
revoke all on droply_private.referral_signing_key from public,anon,authenticated;
insert into droply_private.referral_signing_key(secret)
values(encode(extensions.gen_random_bytes(32),'hex'));

create function droply_private.valid_referral_proof(p_message text,p_ts bigint,p_sig text)
returns boolean language plpgsql stable security definer set search_path='' as $$
declare k text; expected bytea;
begin
 if p_message is null or p_ts is null or p_sig is null or p_sig !~ '^[0-9a-f]{64}$'
 or abs(extract(epoch from now())-p_ts::numeric)>120 then return false; end if;
 select secret into k from droply_private.referral_signing_key where singleton;
 if k is null then return false; end if;
 expected:=extensions.hmac(convert_to(p_message,'UTF8'),decode(k,'hex'),'sha256');
 -- Compare digests rather than attacker-controlled prefixes of a MAC.
 return sha256(expected)=sha256(decode(p_sig,'hex'));
end; $$;
revoke all on function droply_private.valid_referral_proof(text,bigint,text) from public,anon,authenticated;

-- Preserve prior validations and locks, remove direct public execution.
alter function public.record_referral_visit(text,uuid,uuid) rename to record_referral_visit_internal;
alter function public.create_test_order(uuid,uuid,text,integer,uuid,uuid) rename to create_test_order_internal;
revoke all on function public.record_referral_visit_internal(text,uuid,uuid),public.create_test_order_internal(uuid,uuid,text,integer,uuid,uuid) from public,anon,authenticated;
create table public.test_referral_bindings (
 visit_id uuid primary key references public.referral_visits(id) on delete cascade,
 buyer_id uuid references auth.users(id) on delete cascade,
 visit_day date not null
);
create index test_referral_binding_buyer_day_idx on public.test_referral_bindings(buyer_id,visit_day);
create index referral_visits_partner_day_idx on public.referral_visits(affiliate_id,visit_day);
alter table public.test_referral_bindings enable row level security;
revoke all on public.test_referral_bindings from public,anon,authenticated;

create function public.record_signed_referral_visit(p_code text,p_product uuid,p_visitor uuid,p_ts bigint,p_sig text)
returns uuid language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); partner uuid; visit uuid; bound uuid;
 local_day date:=(now() at time zone 'Asia/Jakarta')::date;
begin
 if p_code is null or p_code !~ '^[a-f0-9]{32}$' or p_visitor is null then return null; end if;
 if not droply_private.valid_referral_proof(concat_ws('|','rpc-visit-v1',p_code,coalesce(p_product::text,'-'),p_visitor::text,coalesce(actor::text,'-'),p_ts::text),p_ts,p_sig) then raise exception 'Invalid server proof'; end if;
 select a.user_id into partner from public.affiliate_applications a join public.profiles p on p.id=a.user_id
 where a.referral_code=p_code and a.status='approved' and p.role='affiliate';
 if partner is null or partner=actor then return null; end if;
 -- Serializes the per-partner/day quota even when callers rotate visitor IDs.
 perform pg_advisory_xact_lock(hashtextextended('droply-partner-day:'||partner::text||':'||local_day::text,0));
 if actor is not null then
  perform pg_advisory_xact_lock(hashtextextended('droply-visitor-account:'||actor::text||':'||local_day::text,0));
 end if;
 select v.id into visit from public.referral_visits v where v.affiliate_id=partner and v.product_id is not distinct from p_product and v.visitor_id=p_visitor and v.visit_day=local_day;
 if visit is null then
  if (select count(*) from public.referral_visits v where v.affiliate_id=partner and v.visit_day=local_day)>=5000 then return null; end if;
  if actor is not null and (select count(*) from public.test_referral_bindings b where b.buyer_id=actor and b.visit_day=local_day)>=60 then return null; end if;
 end if;
 visit:=public.record_referral_visit_internal(p_code,p_product,p_visitor);
 if visit is null then return null; end if;
 insert into public.test_referral_bindings(visit_id,buyer_id,visit_day) values(visit,actor,local_day) on conflict(visit_id) do nothing;
 select b.buyer_id into bound from public.test_referral_bindings b where b.visit_id=visit for update;
 if not found or (bound is not null and bound is distinct from actor) then return null; end if;
 if actor is not null and bound is null then
  if (select count(*) from public.test_referral_bindings b where b.buyer_id=actor and b.visit_day=local_day)>=60 then return null; end if;
  update public.test_referral_bindings set buyer_id=actor where visit_id=visit;
 end if;
 return visit;
end; $$;

create function public.create_signed_test_order(p_product uuid,p_request uuid,p_method text,p_expected_total integer,p_visit uuid,p_visitor uuid,p_ts bigint,p_sig text)
returns uuid language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); bound uuid; day_value date; result_id uuid; valid_visit boolean:=false;
begin
 if actor is null or p_product is null or p_request is null or p_method is null or p_method not in ('qris','va','wallet') or p_expected_total is null then raise exception 'Invalid test order'; end if;
 if not droply_private.valid_referral_proof(concat_ws('|','rpc-order-v1',actor::text,p_product::text,p_request::text,p_method,p_expected_total::text,coalesce(p_visit::text,'-'),coalesce(p_visitor::text,'-'),p_ts::text),p_ts,p_sig) then raise exception 'Invalid server proof'; end if;
 perform 1 from public.profiles where id=actor for update;
 if not found then raise exception 'Verified account required'; end if;
 -- Existing order retry must not claim a new visit.
 if exists(select 1 from public.test_orders o where o.buyer_id=actor and o.request_id=p_request) then
  return public.create_test_order_internal(p_product,p_request,p_method,p_expected_total,null,null);
 end if;
 if p_visit is not null and p_visitor is not null then
  select b.visit_day into day_value from public.test_referral_bindings b where b.visit_id=p_visit;
  if found then
   -- Same account/day lock order as the referral recorder, before binding row lock.
   perform pg_advisory_xact_lock(hashtextextended('droply-visitor-account:'||actor::text||':'||day_value::text,0));
   select b.buyer_id into bound from public.test_referral_bindings b join public.referral_visits v on v.id=b.visit_id
   where b.visit_id=p_visit and v.visitor_id=p_visitor for update of b;
   if found and (bound is null or bound=actor) then
    valid_visit:=bound=actor or (select count(*) from public.test_referral_bindings b where b.buyer_id=actor and b.visit_day=day_value)<60;
    valid_visit:=coalesce(valid_visit,false);
   end if;
  end if;
 end if;
 result_id:=public.create_test_order_internal(p_product,p_request,p_method,p_expected_total,
 case when valid_visit then p_visit else null end,case when valid_visit then p_visitor else null end);
 if valid_visit and exists(select 1 from public.test_orders o where o.id=result_id and o.affiliate_id is not null) then
  update public.test_referral_bindings set buyer_id=actor where visit_id=p_visit and buyer_id is null;
 end if;
 return result_id;
end; $$;
revoke all on function public.record_signed_referral_visit(text,uuid,uuid,bigint,text),public.create_signed_test_order(uuid,uuid,text,integer,uuid,uuid,bigint,text) from public,anon,authenticated;
grant execute on function public.record_signed_referral_visit(text,uuid,uuid,bigint,text) to anon,authenticated;
grant execute on function public.create_signed_test_order(uuid,uuid,text,integer,uuid,uuid,bigint,text) to authenticated;
commit;
