# Security hardening, phase 1

Source review: migrations 0001–0011 enforce role column grants, RLS, private product files, server/database pricing, self-referral checks, test payment/commission uniqueness, per-affiliate wallet locks, and withdrawal reservation. These are source observations, not verified behavior of the deployed database.

Apply 0012 once after 0011. Adds six database audit triggers and an administrator-only audit projection; UI at /admin/security. Logs include opaque account and target IDs, timestamps, status and limited monetary metadata; no names, emails, raw referral tokens, passwords, product paths or promotion text. Audit starts at migration time, records successful changes only, does not track all reads/failed requests or privileged deletes/cascades, and is not tamper-proof against database owners. Establish retention/access and incident procedures before launch. The referral cap (60 distinct recorded visits per visitor ID per WIB day) serializes requests sharing one ID; repeat visits remain deduplicated. Public RPC and rotated identifiers are still an abuse risk. Do not use indicative clicks as proof of sale.

Baseline browser headers prohibit framing, plugin objects, foreign base URLs, MIME sniffing and unneeded device permissions. This is not a full XSS CSP; add nonce-based CSP and HTTPS/HSTS at deployment after testing. Preview embeds may be blocked intentionally. No changes to balances or production payment capability, no new environment variables.

Run supabase/tests/security_readiness.sql in SQL Editor; expected 24 rows all true (11 RLS checks plus 13 additional checks). Verify against actual schema. This is not a live access test.

Manual negative tests with disposable local accounts and test data:
- Signed out: admin/account pages redirect, sample download cannot be fetched.
- Customer and affiliate: admin page and direct admin-only RPC deny access; cannot edit own role or another account, query another buyer's order, alter amounts or write commission/balance rows. Use isolated sessions; do not share credentials or tokens.
- Buyer: own confirmed sample download works; pending/cancelled and other buyer's sample download fail. Product-file bucket must deny non-admin private file access.
- Admin: create/edit a test product, confirm a pending test order, release test commission and review test withdrawal; audit rows appear once per actual transition. Repeated confirmation/release/review must not duplicate records; compare balances.
- Checkout: invalid price and draft products fail; repeated request ID returns original order. Test concurrent withdrawal requests in two sessions, ensuring reserved+completed never exceed released. 
- Referral: repeated visit same browser same day stays deduplicated; cap is not anti-bot or production-grade attribution.
- Run npm run typecheck and npm run build, npm audit --omit=dev (review results rather than blind force upgrades), inspect response headers in DevTools.

Production blockers: authenticated server-bound referral attribution, abuse controls with shared rate-limit infrastructure and trusted network identity, verified admin MFA and recovery, password reset, email delivery, security review of upload content, audit retention and monitoring, backup/restore, actual gateway signature and replay protection, independent financial ledger and production entitlements, privacy/cookie choices and legal/business readiness. Never expose service-role credentials or activate live payments based on these checks alone.
