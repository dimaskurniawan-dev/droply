# Business analytics foundation

Admin overview now contains an isolated client-side analytics panel. Default mode has no business metrics because orders, products and commissions are not yet connected. Preview is opt-in, resets on reload, uses deterministic synthetic paid orders and is explicitly labelled throughout. It does not write to Supabase. Real account counts are unchanged.

Period controls use WIB calendar dates, with 1/7/30/90 day or custom range (up to 366 days). Revenue means gross paid order value; "pendapatan setelah komisi" excludes payment fees, refunds, taxes and other costs. Demo commissions use 40% only on attributed orders. Demo counts and rankings use the same synthetic dataset. Charts are responsive SVG, with focusable data points and reduced-motion support. No new dependencies or SQL migrations.

Next phase: replace synthetic adapter with server-authorized aggregations from actual orders, payments, refund records and commission ledger; include currency, timezone and refund rules; never expose financial data to non-admins. Verify dates, keyboard access, mobile layout and preview reset in browser.