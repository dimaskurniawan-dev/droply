import Link from "next/link";
import { ChevronLeft, ChevronRight, ListFilter, Search, UsersRound } from "lucide-react";
import { pageSize, readDirectory } from "../../../lib/admin/data";
import { Badge, EmptyState, PageHeading } from "../_components/ui";

export const metadata = { title: "Pengguna" };
type Parameters = Promise<Record<string, string | string[] | undefined>>;

export default async function UsersPage({ searchParams }: { searchParams: Parameters }) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const role = params.role === "admin" || params.role === "affiliate" || params.role === "customer" ? params.role : "";
  const rawPage = typeof params.page === "string" ? Number(params.page) : 1;
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 && rawPage <= 1_000_000 ? rawPage : 1;
  const result = await readDirectory(q, role, page);
  const href = (p: number) => "/admin/users?" + new URLSearchParams({ q, role, page: String(p) });
  return <>
    <PageHeading title="Pengguna" description="Telusuri profil dan role yang terdaftar di Droply." />
    <section className="ad-panel ad-table-panel" aria-label="Direktori pengguna">
      <div className="ad-table-heading"><h2>Direktori profil</h2><Badge tone={result ? "green" : "neutral"}>{result ? "Supabase" : "Belum terhubung"}</Badge></div>
      <form className="ad-filters" action="/admin/users" key={q + ":" + role}>
        <label className="ad-field"><Search /><input type="search" name="q" defaultValue={q} maxLength={80} placeholder="Cari nama pengguna" aria-label="Cari nama pengguna" /></label>
        <label className="ad-select"><ListFilter /><select name="role" aria-label="Filter role" defaultValue={role}>
          <option value="">Semua role</option><option value="customer">Customer</option><option value="affiliate">Affiliate</option><option value="admin">Admin</option>
        </select></label><button className="ad-button" type="submit">Terapkan</button>
        {(q || role) && <Link className="ad-text-link" href="/admin/users">Reset</Link>}
      </form>
      {result?.rows.length ? <div className="ad-table-scroll"><table className="ad-table">
        <thead><tr><th>Nama pengguna</th><th>Role</th><th>ID singkat</th></tr></thead>
        <tbody>{result.rows.map(p => <tr key={p.id}><td><div className="ad-table-user"><span className="ad-avatar">{Array.from(p.display_name.trim())[0]?.toUpperCase() || <UsersRound size={14}/>}</span>
          <span>{p.display_name.trim() || "Tanpa nama"}</span></div></td><td><Badge tone={p.role === "admin" ? "blue" : "neutral"}>{p.role}</Badge></td>
          <td><code>{p.id.slice(0, 8)}</code></td></tr>)}</tbody>
      </table></div> : <EmptyState icon={UsersRound} title={result ? "Tidak ada profil yang ditampilkan" : "Direktori belum tersedia"}>
        {result ? "Coba nama atau role lain, atau kembali ke halaman pertama." : "Periksa koneksi Supabase dan pastikan migrasi direktori admin sudah diterapkan."}</EmptyState>}
      {result && <div className="ad-table-foot"><span>{result.rows.length ? `${(page - 1) * pageSize + 1}–${(page - 1) * pageSize + result.rows.length} dari ${result.count} profil` : "Tidak ada hasil di halaman ini"}</span>
        <div>{page > 1 && <Link href={href(result.rows.length ? page - 1 : 1)}><ChevronLeft size={14}/>{result.rows.length ? "Sebelumnya" : "Halaman pertama"}</Link>}
          {page * pageSize < result.count && <Link href={href(page + 1)}>Berikutnya<ChevronRight size={14}/></Link>}</div></div>}
    </section>
  </>;
}
