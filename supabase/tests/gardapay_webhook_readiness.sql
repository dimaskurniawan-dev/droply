-- Read-only configuration checks.
select 'Webhook RLS enabled' as check_name,relrowsecurity as passed from pg_class where oid='public.test_gardapay_webhook_events'::regclass
union all select 'Direct event access closed',not has_any_column_privilege('anon','public.test_gardapay_webhook_events','SELECT') and not has_any_column_privilege('authenticated','public.test_gardapay_webhook_events','SELECT') and not has_any_column_privilege('anon','public.test_gardapay_webhook_events','INSERT') and not has_any_column_privilege('authenticated','public.test_gardapay_webhook_events','INSERT')
union all select 'Sessionless receiver available',has_function_privilege('anon','public.receive_test_gardapay_webhook(uuid,uuid,uuid,integer,bigint,bigint,text,bigint,bigint,text)','EXECUTE')
union all select 'Authenticated direct receiver denied',not has_function_privilege('authenticated','public.receive_test_gardapay_webhook(uuid,uuid,uuid,integer,bigint,bigint,text,bigint,bigint,text)','EXECUTE')
union all select 'Unique receipt log',exists(select 1 from pg_constraint where conrelid='public.test_gardapay_webhook_events'::regclass and contype='u' and pg_get_constraintdef(oid)='UNIQUE (transaction_id)')
order by check_name;
