import Link from "next/link";
import { ArrowLeft, Layers, LayoutDashboard, LogOut } from "lucide-react";
import { requireAccount } from "../../lib/auth";
import { logout } from "../auth/actions";
import "../auth/auth.css";
export default async function AccountPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { user, profile } = await requireAccount();
  const status = (await searchParams).status;
  return <main className="auth-shell">
    <Link className="auth-back" href="/"><ArrowLeft size={16} aria-hidden /> Kembali ke Droply</Link>
    <section className="auth-panel">
      <div className="auth-brand"><Layers size={28} aria-hidden /> droply</div>
      <h1>Halo, {profile.display_name || "kamu"}.</h1>
      {profile.role === "admin" ? <Link className="action action--primary" href="/admin"><LayoutDashboard size={16} aria-hidden /> Buka workspace admin</Link> :
        <p>Akun berhasil terhubung. Dashboard lengkap menyusul.</p>}
      <div className="account-meta"><p>Email: {user.email}</p><p>Role: {profile.role}</p></div>
      {status === "logout-failed" && <p role="status">Belum berhasil keluar. Silakan coba lagi.</p>}
      <form action={logout}><button className="action action--neutral" type="submit"><LogOut size={16} aria-hidden /> Keluar</button></form>
    </section>
  </main>;
}
