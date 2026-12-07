import Link from "next/link";
import { Waypoints, ChevronLeft, ChevronRight } from "lucide-react";
import { readAdminApplications,statusLabels } from "../../../lib/affiliate/data";
import { Badge,EmptyState,PageHeading } from "../_components/ui";
import { Review } from "./review";
export const metadata={title:"Affiliate"};
export default async function Affiliates({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const p=await searchParams;
 const status=p.status==="approved"||p.status==="rejected"||p.status==="pending"?p.status:p.status==="all"?"":"pending";
 const raw=Number(typeof p.page==="string"?p.page:1),page=Number.isSafeInteger(raw)&&raw>0?Math.min(raw,100000):1;
 const result=await readAdminApplications(status,page);
 const href=(n:number)=>"/admin/affiliates?"+new URLSearchParams({status:status||"all",page:String(n)});
 const feedback=p.result==="approved"?"Affiliate disetujui. Role akun telah diperbarui.":p.result==="rejected"?"Pengajuan ditolak.":p.result==="failed"?"Pengajuan gagal diproses atau sudah berubah.":null;
 return <><PageHeading title="Affiliate" description="Tinjau pengajuan dan kelola penerimaan partner." action={<Link className="ad-button" href="/affiliate">Pratinjau studio</Link>}/>{feedback&&<p role="status" className="ad-inline-note" style={{marginBottom:16}}>{feedback}</p>}
 <section className="ad-panel"><div className="ad-table-heading"><h2>Pengajuan partner</h2><Badge tone={result?"green":"neutral"}>{result?"Terhubung":"Belum terhubung"}</Badge></div>
 <form action="/admin/affiliates" method="get" className="ad-filters"><label className="ad-select"><select name="status" aria-label="Status pengajuan" defaultValue={status||"all"}><option value="all">Semua status</option>{Object.entries(statusLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label><button type="submit" className="ad-button">Terapkan</button></form>
 {result?.rows.length?<div className="ad-table-scroll"><table className="ad-table" style={{minWidth:680}}><thead><tr><th>Pengguna</th><th>Rencana promosi</th><th>Status</th><th>Diajukan</th><th>Aksi</th></tr></thead><tbody>{result.rows.map(r=><tr key={r.user_id}><td><strong>{r.display_name||"Tanpa nama"}</strong><br/><code>{r.user_id.slice(0,8)}</code></td><td style={{maxWidth:360,whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{r.promotion_plan}</td><td><Badge tone={r.status==="approved"?"green":r.status==="pending"?"blue":"neutral"}>{statusLabels[r.status]}</Badge></td><td>{new Date(r.submitted_at).toLocaleDateString("id-ID",{timeZone:"Asia/Jakarta"})}</td><td>{r.status==="pending"?<Review id={r.user_id} name={r.display_name||"Pengguna"}/>:"Selesai"}</td></tr>)}</tbody></table></div>:<EmptyState icon={Waypoints} title={result?"Tidak ada pengajuan":"Data belum tersedia"}>{result?"Pengajuan sesuai filter akan muncul di sini.":"Periksa koneksi dan migration affiliate."}</EmptyState>}
 {result&&<div className="ad-table-foot"><span>{result.count} pengajuan</span><div>{page>1&&<Link href={href(page-1)}><ChevronLeft size={14}/>Sebelumnya</Link>}<span>Halaman {page}</span>{page*20<result.count&&<Link href={href(page+1)}>Berikutnya<ChevronRight size={14}/></Link>}</div></div>}</section></>;
}
