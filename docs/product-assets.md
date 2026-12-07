# Product assets and storefront

Run migration 202612070004_product_assets.sql once after 0003. Existing "published" products from the earlier ready-for-publication stage revert to draft for review. No new dependencies or environment keys.

1. Admin > Produk: create draft. Open its image icon (Kelola aset).
2. Upload public cover (JPG/PNG/WebP <=2 MiB) and private digital file (PDF/ZIP <=6 MiB). Browser uploads directly using the existing signed-in Supabase session. The server verifies role and attaches the object with a version guard; a SQL trigger verifies its existence and product prefix.
3. Return to products, fill description and set Terbit. Check storefront in a signed-out browser. Draft and archived rows are excluded. Checkout remains disabled.
4. Test anonymous/customer access to the private bucket and admin routes; both must fail. Verify only the public RPC fields are returned and that publishing without both objects fails. Do not assume production readiness before these tests.
5. To replace assets, set product back to draft first. Asset-bearing drafts cannot be hard-deleted through the app; archive instead. Replacements and failed attachments may leave unreferenced objects; inspect Storage dashboard and clean only verified unreferenced assets via Storage API/dashboard, never direct SQL deletes. Public covers are publicly accessible even in draft, and cached copies may remain after archiving. The private bucket has no customer download policy yet. Signed download URLs must follow paid-order entitlement verification in a later phase.
6. Catalog returns up to 100 recent published products. Larger files, resumable uploads, pagination for public catalog, malware/content verification, storage version lifecycle and checkout are future work.