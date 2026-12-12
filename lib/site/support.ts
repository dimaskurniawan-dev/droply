export function supportEmail(){
 const value=process.env.DROPLY_SUPPORT_EMAIL?.trim();
 return value&&/^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value)?value:null;
}
export const faqs=[
 {category:"Akun",q:"Bagaimana cara membuat akun?",a:"Buka halaman Daftar, masukkan nama, email aktif dan kata sandi minimal 10 karakter. Ikuti tautan verifikasi email, lalu masuk.",href:"/register",link:"Buat akun"},
 {category:"Akun",q:"Email verifikasi belum masuk. Apa yang harus dilakukan?",a:"Periksa alamat email dan folder spam. Layanan email pengujian memiliki batas pengiriman. Jika tetap gagal, hubungi pengelola melalui kanal yang tersedia.",href:"/contact",link:"Kontak"},
 {category:"Akun",q:"Saya lupa kata sandi. Bagaimana mengatur ulang?",a:"Gunakan halaman lupa kata sandi, lalu buka tautan email di browser yang sama. Pengiriman email pengujian terbatas. Jangan membagikan kata sandi atau OTP.",href:"/forgot-password",link:"Lupa kata sandi"},
 {category:"Pesanan",q:"Apakah saya sudah bisa membayar produk?",a:"Belum. Checkout dan metode pembayaran hanya simulasi. Jangan mengirim uang untuk pesanan uji. Pembayaran nyata akan diumumkan setelah layanan siap.",href:"/legal/terms",link:"Ketentuan layanan"},
 {category:"Pesanan",q:"Di mana saya melihat atau membatalkan pesanan?",a:"Buka Akun saya, lalu Transaksi. Pilih pesanan yang masih menunggu untuk membatalkan. Pesanan uji yang sudah dikonfirmasi tidak dapat dibatalkan melalui simulator.",href:"/account/transactions",link:"Riwayat transaksi"},
 {category:"Unduhan",q:"Di mana file produk yang sudah saya pesan?",a:"Pada tahap ini, pesanan uji berhasil muncul di Koleksi saya dan menu Unduhan. File yang tersedia hanya dokumen teks contoh, bukan produk asli.",href:"/account/downloads",link:"Unduhan"},
 {category:"Unduhan",q:"Apa yang terjadi jika produk digital tidak sesuai?",a:"Simpan nomor pesanan dan uraian kendala. Kebijakan pengembalian dana menjelaskan status layanan uji dan hak konsumen untuk transaksi mendatang.",href:"/legal/refunds",link:"Kebijakan refund"},
 {category:"Affiliate",q:"Bagaimana menjadi affiliate Droply?",a:"Masuk ke akun customer, buka Program affiliate, lalu kirim rencana promosi. Setelah admin menyetujui, Affiliate Studio tersedia.",href:"/account/affiliate",link:"Ajukan pendaftaran"},
 {category:"Affiliate",q:"Bagaimana komisi dihitung?",a:"Setiap produk memiliki persentase komisi. Pada pengujian, komisi dihitung dari nominal pesanan yang teratribusi dan dikonfirmasi admin. Kunjungan saja tidak menghasilkan komisi.",href:"/legal/affiliate",link:"Ketentuan affiliate"},
 {category:"Affiliate",q:"Berapa minimum pencairan?",a:"Minimum pengajuan uji Rp1.000. Untuk production direncanakan Rp10.000. Saldo simulasi tidak bisa ditukar dengan uang asli.",href:"/affiliate/wallet",link:"Dompet affiliate"},
 {category:"Privasi",q:"Bagaimana cookie referral bekerja?",a:"Cookie referral menyimpan identitas browser dan kunjungan selama tujuh hari. Anda dapat menghapusnya melalui pengaturan browser; catatan database yang sudah ada tidak otomatis hilang.",href:"/legal/privacy#cookie",link:"Kebijakan cookie"},
 {category:"Privasi",q:"Bagaimana meminta akses atau penghapusan data?",a:"Gunakan kanal kontak pengelola jika tersedia. Permintaan akan memerlukan prosedur verifikasi identitas yang sesuai. Jangan mengirim dokumen sensitif melalui kanal umum.",href:"/contact",link:"Kontak"}
] as const;
