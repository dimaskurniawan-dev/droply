import { CreditCard, Fingerprint, Mail, Palette, Plug, SlidersHorizontal, UserRound } from "lucide-react";
import { requireAdmin } from "../../../lib/admin/data";
import { Badge, PageHeading, PanelTitle } from "../_components/ui";

export const metadata = { title: "Pengaturan" };
export default async function SettingsPage() {
  const { user, profile } = await requireAdmin();
  return <>
    <PageHeading title="Pengaturan" description="Detail akun admin dan kesiapan konfigurasi workspace." />
    <div className="ad-split ad-settings"><section className="ad-panel"><PanelTitle icon={UserRound}>Akun admin</PanelTitle>
      <div className="ad-account-card"><span className="ad-avatar"><Fingerprint size={24}/></span><div><h3>{profile.display_name.trim() || "Administrator"}</h3><p>{user.email || "Email tidak tersedia"}</p></div></div>
      <dl className="ad-facts"><div><dt>Role saat ini</dt><dd><Badge tone="blue">{profile.role}</Badge></dd></div>
        <div><dt>Supabase Auth</dt><dd><Badge tone="green">Sesi terverifikasi</Badge></dd></div>
        <div><dt>ID akun</dt><dd><code>{profile.id.slice(0, 8)}</code></dd></div></dl>
    </section><section className="ad-panel"><PanelTitle icon={SlidersHorizontal}>Konfigurasi platform</PanelTitle>
      {[
        { icon: Palette, label: "Branding", description: "Identitas visual mengikuti tema Droply.", status: "Tema bawaan" },
        { icon: CreditCard, label: "Pembayaran", description: "Pengaturan penyedia pembayaran.", status: "Belum tersedia" },
        { icon: Mail, label: "Email", description: "Pengaturan email platform.", status: "Belum tersedia" },
        { icon: Plug, label: "Integrasi", description: "Koneksi layanan tambahan.", status: "Belum tersedia" },
      ].map(({ icon: Icon, label, description, status }) => <div className="ad-config-row" key={label}><Icon size={17}/><div><strong>{label}</strong><small>{description}</small></div><Badge>{status}</Badge></div>)}
    </section></div>
  </>;
}
