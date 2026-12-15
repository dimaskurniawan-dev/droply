# QRIS-only payment direction (prelaunch)

Decision: new test checkout offers QRIS only. Server action rejects other methods before signing order RPC. Existing VA/e-wallet test records, method labels, migrations, wallet balances, referral and commission behavior remain unchanged. No actual QR code, funds, provider API, new environment variable or migration is introduced by this commit.

## Provider decision
Reviewed https://github.com/ahmadzakiyox/shoppepay-api-gateway at 4fbcbd0ad380cc232890e563bcabfec0ad313faa. README explicitly describes unofficial portal session automation, nominal/time matching, in-memory deduplication, QR generation from static merchant QR, and proprietary license. server.js is obfuscated; raw source referenced in package scripts is absent in the inspected tree. No code copied or executed; no tokens requested. Commercial use permission, behavior and provider authorization are not verified. A payment response keyed only by amount/time is not sufficient as a production entitlement authority. In-memory claims may be lost on restart or consumed before local commit. Do not insert a portal session token or use this component in production on the basis of its README.

Official references:
- https://www.shopeepay.co.id/merchant/daftar-qris
- https://www.shopeepay.co.id/bisnis
- https://product.shopeepay.com/integration/get-started
- https://product.shopeepay.com/integration/api/shopeepay-gateway
- https://www.bi.go.id/id/fungsi-utama/sistem-pembayaran/ritel/kanal-layanan/QRIS/default.aspx

Ask ShopeePay about merchant eligibility for digital products and affiliate commissions, online QRIS acceptance, official API access, sandbox credentials, fees, settlement, refunds, and contractual permissions. Merchant QRIS registration does not automatically confer API access. For approved static QRIS use, manual reconciliation from the official merchant portal is a separate possible flow; do not use customer screenshots as proof, and confirm permitted online use with provider first. No handling funds on behalf of unrelated merchants.

## Future production implementation
Separate production orders/payments/entitlements from test tables. Store immutable price and commission snapshots; use stable merchant reference and provider invoice ID. Generate dynamic QRIS through an authorized provider API, keep credentials server-only. Verify signed callback or authoritative status response, merchant identity, exact invoice reference, currency, amount and payment state. Commit unique provider transaction ID, order transition and entitlement atomically; retries cannot create extra commissions. Handle expiry, late payments, refunds, reversals and reconciliation. Commission hold and payout remain separate from payment confirmation; planned payout minimum Rp10,000. Never auto-confirm based on client messages or amount/time alone. Keep test checkout labeled and disable production payment until actual integration, security tests, business policies and launch readiness are complete.

## Local regression
Pull main, run npm run typecheck, npm run build and npm run dev. Verify QRIS-only new checkout; old test VA/e-wallet history still renders; signed referral and no-referral test orders, admin MFA confirmation, commission and wallet remain unchanged. No migration required for this change.