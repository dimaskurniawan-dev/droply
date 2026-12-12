-- Read-only checks. Run after 0012 in the SQL Editor; no rows are modified.
-- These inspect grants and schema, not end-to-end enforcement or concurrency.
select 'RLS: '||c.relname as check_name,c.relrowsecurity as passed
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relname in ('profiles','products','wishlist_items','affiliate_applications','referral_visits','test_orders','test_payment_events','test_commissions','test_wallet_credits','test_withdrawals','security_audit_events')
union all
select 'Profile role cannot be edited by authenticated',not has_column_privilege('authenticated','public.profiles','role','UPDATE')
union all
select 'No authenticated order update',not has_any_column_privilege('authenticated','public.test_orders','UPDATE')
union all
select 'No authenticated commission insert',not has_any_column_privilege('authenticated','public.test_commissions','INSERT')
union all
select 'No authenticated wallet credit insert',not has_any_column_privilege('authenticated','public.test_wallet_credits','INSERT')
union all
select 'No authenticated withdrawal update',not has_any_column_privilege('authenticated','public.test_withdrawals','UPDATE')
union all
select 'No authenticated audit insert',not has_any_column_privilege('authenticated','public.security_audit_events','INSERT')
union all
select 'No authenticated audit update',not has_any_column_privilege('authenticated','public.security_audit_events','UPDATE')
union all
select 'No authenticated audit delete',not has_table_privilege('authenticated','public.security_audit_events','DELETE')
union all
select 'Internal wallet helper not executable',not has_function_privilege('authenticated','public.test_wallet_totals(uuid)','EXECUTE') and not has_function_privilege('anon','public.test_wallet_totals(uuid)','EXECUTE')
union all
select 'Anonymous payment confirmation denied',not has_function_privilege('anon','public.confirm_test_payment(uuid)','EXECUTE')
union all
select 'Anonymous audit read denied',not has_function_privilege('anon','public.admin_security_audit(integer)','EXECUTE')
union all
select 'Product file bucket private',exists(select 1 from storage.buckets where id='product-files' and not public)
union all
select 'All 6 audit triggers enabled',count(*)=6 from pg_trigger where not tgisinternal and tgenabled in ('O','A') and tgname in ('droply_audit_profile_role','droply_audit_product','droply_audit_application','droply_audit_order','droply_audit_credit','droply_audit_withdrawal')
order by check_name;
