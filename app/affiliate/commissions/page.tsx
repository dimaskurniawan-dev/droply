import { Receipt,FlaskConical } from "lucide-react";
import { readTestCommissions,readCommissionDaily } from "../../../lib/orders/simulation";
import { orderDate } from "../../../lib/orders/model";
import { rupiah } from "../../../lib/products/model";
import { CommissionTrend } from "../commission-trend";
export const metadata={title:"Komisi"};
export default async function Commissions(){
 const [rows,days]=await Promise.all([readTestCommissions(),readCommissionDaily()]);
 return <div className="af-page"><header className="af-heading"><div><span className="af-kicker">PARTNER FINANCE / TEST</span><h1>Riwayat komisi</h1><p>Komisi simulasi dari pesanan uji yang telah dikonfirmasi.</p></div></header><p className="af-preview"><FlaskConical size={15}/> Semua nominal merupakan data pengujian dan tidak dapat dicairkan.</p><CommissionTrend days={days}/><div className="af-section-head"><h2>Komisi terakhir</h2><span>Maksimal 100 catatan</span></div><section className="af-panel">{rows?.length?rows.map(r=><div key={r.order_id} className="af-panel-head" style={{padding:18,margin:0,borderBottom:"1px solid var(--af-border)"}}><div><h2>{r.product_name}</h2><p>{orderDate(r.created_at)} WIB · TEST-{r.order_id.slice(0,8).toUpperCase()}</p></div><strong style={{color:"var(--af-accent)"}}>{rupiah(r.amount)}</strong></div>):<div className="af-empty"><Receipt size={32}/><h2>{rows===null?"Data belum tersedia":"Belum ada komisi uji"}</h2><p>Komisi muncul setelah pesanan referral dikonfirmasi oleh admin.</p></div>}</section></div>;
}
