-- Read-only checks, no secrets.
select 'RLS enabled' as check_name,relrowsecurity as passed from pg_class where oid='public.test_gardapay_invoices'::regclass
union all select 'Direct invoice access closed',not has_any_column_privilege('anon','public.test_gardapay_invoices','SELECT') and not has_any_column_privilege('authenticated','public.test_gardapay_invoices','SELECT') and not has_any_column_privilege('authenticated','public.test_gardapay_invoices','INSERT') and not has_any_column_privilege('authenticated','public.test_gardapay_invoices','UPDATE')
union all select 'Anonymous reserve denied',not has_function_privilege('anon','public.reserve_test_gardapay(uuid,bigint,text)','EXECUTE')
union all select 'Anonymous apply denied',not has_function_privilege('anon','public.apply_test_gardapay(uuid,uuid,integer,text,bigint,bigint,text,bigint,bigint,text)','EXECUTE')
union all select 'Gateway ID unique',exists(select 1 from pg_constraint where conrelid='public.test_gardapay_invoices'::regclass and contype='u' and pg_get_constraintdef(oid)='UNIQUE (gateway_id)')
union all select 'Receipt unique',exists(select 1 from pg_constraint where conrelid='public.test_gardapay_invoices'::regclass and contype='u' and pg_get_constraintdef(oid)='UNIQUE (transaction_id)')
order by check_name;
