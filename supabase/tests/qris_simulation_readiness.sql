-- Read-only, run after 0015.
select 'Invoice RLS enabled' as check_name,relrowsecurity as passed from pg_class where oid='public.test_qris_invoices'::regclass
union all select 'No direct invoice access',not has_any_column_privilege('anon','public.test_qris_invoices','SELECT') and not has_any_column_privilege('authenticated','public.test_qris_invoices','SELECT') and not has_any_column_privilege('authenticated','public.test_qris_invoices','UPDATE') and not has_any_column_privilege('authenticated','public.test_qris_invoices','INSERT')
union all select 'Unique payment transaction',exists(select 1 from pg_constraint where conrelid='public.test_qris_invoices'::regclass and contype='u' and pg_get_constraintdef(oid)='UNIQUE (transaction_id)')
union all select 'Anonymous invoice denied',not has_function_privilege('anon','public.create_test_qris_invoice(uuid)','EXECUTE')
union all select 'Anonymous check denied',not has_function_privilege('anon','public.check_test_qris_payment(uuid)','EXECUTE')
union all select 'Anonymous signal denied',not has_function_privilege('anon','public.signal_test_qris_payment(uuid)','EXECUTE')
order by check_name;
