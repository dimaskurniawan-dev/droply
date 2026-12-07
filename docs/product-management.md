# Product management — phase 1

1. Run supabase/migrations/202612070003_products.sql once in the existing project SQL Editor, after the profiles migration.
2. Pull main and restart the Next.js dev server. No new npm dependencies or environment variables.
3. Sign in as admin and open /admin/products. Create a draft, refresh, edit price and commission, filter by category/status, archive a product and delete an unwanted draft.
4. Test as a separate customer: /admin/products must redirect and direct PostgREST read/write calls must not reveal or modify any products. Test signed-out access too.

All amounts are integer IDR. Commission is an integer percentage setting only, not a payment or ledger. Draft/published/archived are database statuses; published means ready for the next storefront phase and is not publicly visible yet. Only drafts can be deleted directly; archive other products. Product files, thumbnail storage, public catalog, orders and actual commission accounting are outside this phase.

Every read/write action checks the admin role server-side; RLS separately restricts direct access. Update/delete match the last-read updated_at timestamp to prevent accidental stale edits. No service-role key is needed. Production readiness requires running build, browser and direct RLS tests in development first.
