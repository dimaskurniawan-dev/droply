# Customer account — foundation

Run migration 202612070005_customer_wishlist.sql once after product assets migration. Pull main; no new dependency or environment variables.

/account is a protected personal workspace for all signed-in roles; admins retain a link to /admin. Pages: overview, library, downloads, transactions, wishlist, profile, security. Overview shows actual verified profile and published products. Wishlist uses own-row RLS and can only add items from published_catalog(). Wishlist and public catalog currently show at most 100 entries; unavailable saved items can be removed. Profile updates display_name only; role and email are not editable. No private product file paths or signed URLs are exposed.

Library, downloads, and transactions explicitly show that order/entitlement infrastructure is not connected. Password reset, email change and MFA are not implemented. Header switches to account link for authenticated users.

Tests: register a separate customer with a permitted email; confirm login, profile update after refresh, add/remove wishlist after refresh, logout and signed-out redirect, mobile navigation, and verify admin still works. Verify direct RLS calls cannot read/write another user's wishlist or change profile role. Build, typecheck, browser and live database tests required.