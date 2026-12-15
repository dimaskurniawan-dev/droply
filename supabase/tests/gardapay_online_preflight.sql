-- Run before changing origins, after 0018. No keys or private user data.
select gateway_origin,gateway_status,count(*) as invoice_count from public.test_gardapay_invoices group by 1,2 order by 1,2;
select count(*) as unresolved_local_invoices from public.test_gardapay_invoices where gateway_origin='http://127.0.0.1:3001' and gateway_status in ('reserved','pending');
