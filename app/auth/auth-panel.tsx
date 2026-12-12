import Link from "next/link";
import { ArrowLeft, Layers, LockKeyhole } from "lucide-react";
import { login, register } from "./actions";
import { PasswordField } from "./password-field";
import { supabaseConfig } from "../../lib/supabase/config";
import "./auth.css";

const messages: Record<string, string> = {
  setup: "Supabase belum dikonfigurasi. Hubungkan project untuk mengaktifkan akun.",
  invalid: "Periksa kembali informasi yang kamu masukkan.",
  failed: "Pendaftaran belum berhasil. Coba lagi nanti.",
  "check-email": "Periksa email untuk tautan konfirmasi. Jika akun sudah ada, gunakan halaman masuk.",
  "password-updated": "Kata sandi berhasil diperbarui. Silakan masuk kembali.",
  "confirm-failed": "Tautan konfirmasi tidak valid atau sudah kedaluwarsa.",
};
export function AuthPanel({ mode, status, next }: { mode: "login" | "register"; status?: string; next?: string }) {
  const signup = mode === "register";
  const ready = Boolean(supabaseConfig());
  const notice = !ready ? messages.setup : status && Object.hasOwn(messages, status) ? messages[status] : null;
  return <main className="auth-shell">
    <Link className="auth-back" href="/"><ArrowLeft size={16} aria-hidden /> Kembali ke Droply</Link>
    <section className="auth-panel">
      <div className="auth-brand"><Layers size={28} aria-hidden /> droply</div>
      <h1>{signup ? "Buat akun." : "Selamat datang kembali."}</h1>
      <p>{signup ? "Mulai perjalanan kreatifmu bersama Droply." : "Masuk untuk mengakses akun Droply."}</p>
      {notice && <p role="status" className="auth-notice">{notice}</p>}
      <form action={signup ? register : login} className="auth-form">
        {!signup && next && <input type="hidden" name="next" value={next} />}
        {signup && <label>Nama<input name="display_name" autoComplete="name" required maxLength={80} placeholder="Nama kamu" /></label>}
        <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="nama@email.com" /></label>
        <PasswordField key={mode} signup={signup} />
        {!signup&&<Link className="auth-forgot" href="/forgot-password">Lupa kata sandi?</Link>}
        <button className="action action--primary" disabled={!ready} type="submit">{signup ? "Buat akun" : "Masuk"}</button>
      </form>
      {signup && <p className="auth-policy-links">Sebelum membuat akun, baca <Link href="/legal/terms">Syarat dan ketentuan</Link> serta <Link href="/legal/privacy">Kebijakan privasi</Link> versi pra-peluncuran.</p>}
      <p className="auth-switch">{signup ? "Sudah punya akun?" : "Belum punya akun?"} <Link href={signup ? "/login" : "/register"}>{signup ? "Masuk" : "Daftar"}</Link></p>
      <div className="auth-foot"><LockKeyhole size={14} aria-hidden /> Autentikasi Droply</div>
    </section>
  </main>;
}
