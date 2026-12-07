# Droply

Storefront produk digital dan ekosistem affiliate. Tahap awal: prototipe, belum menerima pembayaran asli.

## Menjalankan lokal

Gunakan Node.js 22+ dan konfigurasi Supabase yang sudah dipakai untuk login.

```bash
npm ci
npm run dev
```

Buka http://localhost:3000. Katalog masih berupa data contoh. Jangan memasukkan API key atau data pelanggan ke repo publik ini. Lihat [roadmap](docs/roadmap.md).

## Workspace admin

Dengan skema autentikasi yang sudah aktif, jalankan migrasi [direktori admin](supabase/migrations/202612070002_admin_directory.sql) sekali di Supabase SQL Editor. Migrasi ini menyediakan pembacaan nama, role, ID, dan ringkasan profil untuk admin. Tanpa migrasi ini, workspace menampilkan status direktori belum tersedia.

Masuk di `/login` menggunakan akun ber-role `admin`, lalu pilih **Buka workspace admin** di `/account` atau buka `/admin`. Direktori pengguna memakai Supabase. Draf produk hanya ada di memori selama halaman produk terbuka. Pengaturan pembayaran, email, dan integrasi merupakan pratinjau.

Jalankan `npm run typecheck` dan `npm run build` untuk memverifikasi perubahan.
