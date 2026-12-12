import Link from "next/link";
import { Activity, ArrowRight, ArrowUpRight, CalendarDays, CircleUserRound, Database, Layers2, ListChecks, Package, Settings2, ShieldCheck, UsersRound, Waypoints } from "lucide-react";
import { readProfileCounts, requireAdmin } from "../../lib/admin/data";
import { analyticsRange } from "../../lib/admin/analytics-model";
import { readTestAnalytics } from "../../lib/admin/analytics";
import { Count } from "./_components/count";
import { BusinessAnalytics } from "./_components/business-analytics";
import { Badge, PageHeading, PanelTitle } from "./_components/ui";

export const metadata = { title: "Ringkasan" };

export default async function Overview({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const { profile } = await requireAdmin();
  const today = new Intl.DateTimeFormat("sv-SE", {timeZone:"Asia/Jakarta",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const range=analyticsRange(await searchParams,today);
  const [counts,analytics]=await Promise.all([readProfileCounts(),readTestAnalytics(range.from,range.to)]);
  const stats = [
    { label: "Total pengguna", icon: UsersRound, value: counts && counts.admin + counts.affiliate + counts.customer },
    { label: "Customer", icon: CircleUserRound, value: counts?.customer },
    { label: "Affiliate", icon: Waypoints, value: counts?.affiliate },
    { label: "Admin", icon: ShieldCheck, value: counts?.admin },
  ];
  const date = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "long", year: "numeric" }).format(new Date());
  const firstName = profile.display_name.trim().split(/\s+/)[0];
  return <>
    <PageHeading title="Ringkasan" description="Pantau pengguna, katalog, dan kesiapan platform." action={<span className="ad-date"><CalendarDays size={14} />{date}</span>} />
    <section className="ad-welcome">
      <div className="ad-welcome-copy"><span className="ad-overline"><Layers2 size={14} />Droply Workspace</span>
        <h2>{firstName ? `Selamat datang, ${firstName}.` : "Selamat datang."}</h2>
        <p>Mulai dari katalog produk atau lihat siapa saja yang sudah bergabung di Droply.</p>
        <Link className="ad-button ad-button-primary" href="/admin/products">Kelola produk <ArrowRight size={15} /></Link>
      </div>
      <div className="ad-plan" aria-hidden="true"><div className="ad-blueprint">
        <div className="ad-plate ad-plate-base"/><div className="ad-plate ad-plate-mid"/><div className="ad-plate ad-plate-top"><Layers2 /></div>
      </div></div>
    </section>
    <BusinessAnalytics key={range.period+range.from+range.to} today={today} {...range} data={analytics}/>
    <section className="ad-block"><div className="ad-section-head"><h2>Distribusi akun</h2><Link href="/admin/users">Lihat pengguna <ArrowRight size={14} /></Link></div>
      <div className="ad-stats">{stats.map(({ label, icon: Icon, value }) => <article className="ad-stat" key={label}>
        <div className="ad-stat-top"><span>{label}</span><Icon size={16} /></div>
        <strong>{typeof value === "number" ? <Count value={value} /> : <span aria-label="Belum tersedia">—</span>}</strong>
      </article>)}</div>
      {!counts && <p className="ad-note">Ringkasan pengguna belum tersedia. Periksa koneksi dan migrasi direktori admin.</p>}
    </section>
    <div className="ad-split">
      <section className="ad-panel"><PanelTitle icon={ListChecks}>Akses cepat</PanelTitle>
        {[
          { href: "/admin/products", icon: Package, title: "Katalog produk", sub: "Tinjau katalog dan siapkan draf produk." },
          { href: "/admin/users", icon: UsersRound, title: "Direktori pengguna", sub: "Cari profil dan lihat role pengguna." },
          { href: "/admin/settings", icon: Settings2, title: "Pengaturan workspace", sub: "Periksa akun dan konfigurasi platform." },
        ].map(({ href, icon: Icon, title, sub }) => <Link className="ad-quick" href={href} key={href}>
          <span className="ad-tile-icon"><Icon size={17}/></span><span><strong>{title}</strong><small>{sub}</small></span><ArrowUpRight size={15}/></Link>)}
      </section>
      <section className="ad-panel"><PanelTitle icon={Activity}>Status workspace</PanelTitle>
        <div className="ad-status-row"><ShieldCheck /><span>Sesi admin</span><Badge tone="green">Terverifikasi</Badge></div>
        <div className="ad-status-row"><Database /><span>Direktori profil</span><Badge tone={counts ? "green" : "neutral"}>{counts ? "Terhubung" : "Belum tersedia"}</Badge></div>
        <div className="ad-status-row"><Package /><span>Katalog produk</span><Badge>Pratinjau</Badge></div>
      </section>
    </div>
  </>;
}
