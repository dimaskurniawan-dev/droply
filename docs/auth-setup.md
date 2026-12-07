# Supabase Auth — setup development

Gunakan project Supabase baru khusus development. Jangan gunakan kredensial database atau secret/service-role key di repo.

1. Buat project di https://supabase.com/dashboard. Pilih region terdekat yang tersedia.
2. SQL Editor > New query. Salin seluruh isi `supabase/migrations/202612070001_profiles.sql` dan Run sekali. Migration membuat profiles, trigger signup, RLS dan pembatasan kolom role.
3. Salin `.env.example` ke `.env.local`. Isi Project URL dan Publishable key dari Connect/API Keys. Jangan isi secret key.
4. Authentication > URL Configuration: Site URL = http://localhost:3000 untuk development. Tambahkan URL http://localhost:3000/auth/confirm ke Redirect URLs. Ubah Site URL ke domain HTTPS yang benar saat production.
5. Authentication > Providers > Email: aktifkan Email dan Confirm email; atur password minimum 10. Authentication > Email Templates > Confirm signup: ubah target tautan menjadi `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`. Untuk testing pengiriman email, periksa aturan SMTP project; gunakan SMTP yang sesuai sebelum production.
6. Gunakan Node.js 22+, jalankan npm install (lockfile perlu disinkronkan), npm run typecheck, npm run build, npm run dev.
7. Buka /register, konfirmasi email, masuk lewat /login dan cek /account. Pastikan logout berhasil serta /account menolak user yang belum masuk.
8. Uji RLS di development: akun A hanya bisa membaca profil A dan tidak bisa mengubah role sendiri. Akun B tidak bisa membaca profil A. User baru selalu customer.

## Role
Role dikelola dari database oleh operator tepercaya; tidak diterima dari input pendaftaran. Setelah user sendiri mendaftar dan mengonfirmasi email, periksa UUID yang benar di Authentication > Users dan ubah role melalui Table Editor atau SQL Editor sebagai operator. Contoh SQL (ganti UUID dengan UUID yang telah diverifikasi):

```sql
update public.profiles set role = 'admin'
where id = '00000000-0000-0000-0000-000000000000';
```

Affiliate dapat diberi role melalui proses persetujuan admin di tahap berikutnya. Semua akun tetap dapat berbelanja nantinya. `requireRole` harus dipakai pada server page/action sesuai kebutuhan; RLS tetap wajib untuk tabel bisnis berikutnya.

## Belum dikerjakan
Password reset, Google login, MFA, katalog database, dashboard, transaksi, komisi, pembayaran. Belum diuji terhadap project live. Sebelum production, uji email, recovery, rate limits, RLS, session, dan konfigurasi HTTPS.
