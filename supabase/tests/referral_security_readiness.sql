-- Read-only: does not print signing key or modify data.
select 'Old referral RPC closed' as check_name,not has_function_privilege('anon','public.record_referral_visit_internal(text,uuid,uuid)','EXECUTE') and not has_function_privilege('authenticated','public.record_referral_visit_internal(text,uuid,uuid)','EXECUTE') as passed
union all select 'Old checkout RPC closed',not has_function_privilege('authenticated','public.create_test_order_internal(uuid,uuid,text,integer,uuid,uuid)','EXECUTE') and not has_function_privilege('anon','public.create_test_order_internal(uuid,uuid,text,integer,uuid,uuid)','EXECUTE')
union all select 'Signing key schema private',not has_schema_privilege('anon','droply_private','USAGE') and not has_schema_privilege('authenticated','droply_private','USAGE')
union all select 'Signing key table private',not has_any_column_privilege('anon','droply_private.referral_signing_key','SELECT') and not has_any_column_privilege('authenticated','droply_private.referral_signing_key','SELECT')
union all select 'Proof helper private',not has_function_privilege('anon','droply_private.valid_referral_proof(text,bigint,text)','EXECUTE') and not has_function_privilege('authenticated','droply_private.valid_referral_proof(text,bigint,text)','EXECUTE')
union all select 'Binding table private',not has_any_column_privilege('anon','public.test_referral_bindings','SELECT') and not has_any_column_privilege('authenticated','public.test_referral_bindings','SELECT') and not has_any_column_privilege('authenticated','public.test_referral_bindings','UPDATE') and not has_any_column_privilege('authenticated','public.test_referral_bindings','INSERT')
union all select 'Anonymous checkout denied',not has_function_privilege('anon','public.create_signed_test_order(uuid,uuid,text,integer,uuid,uuid,bigint,text)','EXECUTE')
union all select 'Binding RLS enabled',relrowsecurity from pg_class where oid='public.test_referral_bindings'::regclass
union all select 'Signing key configured',exists(select 1 from droply_private.referral_signing_key where singleton and length(secret)=64)
order by check_name;
