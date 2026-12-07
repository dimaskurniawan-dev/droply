# Roadmap Droply

## MVP
- Storefront, katalog dan detail produk.
- Autentikasi dengan role admin, affiliate dan customer; otorisasi di server.
- Database PostgreSQL: produk, order, pembayaran, ledger komisi, withdrawal.
- Payment adapter Midtrans/Duitku dengan sandbox terlebih dahulu. Verifikasi signature, nominal, status dan idempotensi webhook di server.
- Akses file setelah pembayaran valid, menggunakan URL terbatas waktu.
- Dashboard affiliate: referral, komisi pending/available, permintaan withdrawal manual.
- Dashboard admin: produk, pesanan, komisi, refund, audit log.
- Dashboard customer: riwayat pembelian dan unduhan.

## Sebelum production
- Konfirmasi kelayakan merchant dan persetujuan gateway.
- Katalog asli, identitas usaha, kebijakan privasi, syarat penggunaan, refund dan kontak resmi.
- Tes keamanan, transaksi, refund, akses role, serta kondisi webhook ganda.
- Hosting yang mengizinkan penggunaan komersial.
- API keys dan kredensial database hanya di environment server, bukan Git.
