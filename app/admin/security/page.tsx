import { ShieldCheck,History } from "lucide-react";
import { requireAdmin } from "../../../lib/admin/data";
import { createSupabaseServer } from "../../../lib/supabase/server";
import { orderDate } from "../../../lib/orders/model";
import { PageHeading,Badge,EmptyState } from "../_components/ui";
export const metadata={title:"Audit keamanan"};
export const dynamic="force-dynamic";
type Event={id:number;occurred_at:string;actor_id:string|null;source:string;target_id:string;operation:string;details:Record<string,unknown>};
const labels:Record<string,string>={profiles:"Perubahan role",products:"Produk",affiliate_applications:"Pengajuan affiliate",test_orders:"Pesanan uji",test_wallet_credits:"Pelepasan saldo uji",test_withdrawals:"Pencairan uji"};
const actions:Record<string,string>={INSERT:"Dibuat",UPDATE:"Diubah",DELETE:"Dihapus"};
function summary(e:Event){
 const d=e.details;const status=d.status??d.role;const previous=d.previous_status??d.previous_role;
 const parts:string[]=[];
 if(typeof status==="string")parts.push(typeof previous==="string"&&previous!==status?previous+" → "+status:status);
 if(typeof d.amount==="number")parts.push("Rp"+d.amount.toLocaleString("id-ID"));
 if(typeof d.previous_price==="number"&&typeof d.price==="number"&&d.previous_price!==d.price)parts.push("Harga berubah");
 if(d.previous_rate!==undefined&&d.rate!==undefined&&d.previous_rate!==d.rate)parts.push("Komisi berubah");
 if(d.assets_changed===true)parts.push("Aset berubah");
 return parts.join(" · ")||"Perubahan tercatat";
}
export default async function Security(){
 await requireAdmin();const db=await createSupabaseServer();
 const {data,error}=await db.rpc("admin_security_audit",{p_limit:100});
 const rows=error||!Array.isArray(data)?null:data as Event[];
 return <><PageHeading title="Audit keamanan" description="Catatan perubahan penting pada akun, katalog, dan transaksi pengujian."/><div className="ad-panel" style={{padding:18,marginBottom:18}}><p className="ad-inline-note"><ShieldCheck size={20}/> Audit database aktif setelah migration 0012. Catatan dimulai sejak migration diterapkan, bukan riwayat sebelumnya. Ini bukan sertifikasi keamanan.</p></div><section className="ad-panel"><div className="ad-table-heading"><h2>Aktivitas terbaru</h2><Badge tone={rows?"green":"neutral"}>{rows?"Terhubung":"Belum terhubung"}</Badge></div>{rows?.length?<div className="ad-table-scroll"><table className="ad-table" style={{minWidth:780}}><thead><tr><th>Waktu (WIB)</th><th>Aktivitas</th><th>Aktor / target</th><th>Perubahan</th></tr></thead><tbody>{rows.map(e=><tr key={e.id}><td>{orderDate(e.occurred_at)}</td><td><strong>{labels[e.source]??e.source}</strong><br/><small>{actions[e.operation]??e.operation}</small></td><td><small title={e.actor_id??undefined}>{e.actor_id?"Aktor "+e.actor_id.slice(0,8):"Sistem / SQL"}</small><br/><code title={e.target_id}>{e.target_id.slice(0,8)}</code></td><td>{summary(e)}</td></tr>)}</tbody></table></div>:<EmptyState icon={History} title={rows?"Belum ada aktivitas baru":"Audit belum tersedia"}>{rows?"Perubahan penting berikutnya akan tercatat secara otomatis.":"Jalankan migration 0012 dan periksa koneksi."}</EmptyState>}<div className="ad-table-foot"><span>Maksimal 100 aktivitas terbaru · tidak mencatat kata sandi, email, atau token</span></div></section></>;
}
