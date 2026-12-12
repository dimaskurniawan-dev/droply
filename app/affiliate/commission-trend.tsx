import { ChartNoAxesCombined } from "lucide-react";
import type { CommissionDay } from "../../lib/orders/simulation";
import { rupiah } from "../../lib/products/model";
export function CommissionTrend({days}:{days:CommissionDay[]|null}){
 const total=days?.reduce((s,d)=>s+d.amount,0)??0;
 const max=Math.max(1,...(days??[]).map(d=>d.amount));
 return <section className="af-panel af-chart"><div className="af-panel-head"><div><h2>Tren komisi uji</h2><p>30 hari terakhir · WIB · tidak dapat dicairkan</p></div><ChartNoAxesCombined size={20}/></div>{days===null?<p className="af-muted">Data uji belum tersedia untuk akun ini.</p>:<><strong className="af-click-total">{rupiah(total)}</strong><svg viewBox="0 0 600 180" width="100%" role="img" aria-label={"Total komisi simulasi "+rupiah(total)}>{[20,60,100,140].map(y=><line key={y} x1="16" x2="585" y1={y} y2={y} stroke="#495465" strokeDasharray="4 6"/>)}{days.map((d,i)=><g key={d.day}><rect x={20+i*18.8} y={140-118*d.amount/max} width="12" height={118*d.amount/max} rx="3" fill="#79dcc8"><title>{`${d.day}: ${rupiah(d.amount)}`}</title></rect>{[0,7,14,21,29].includes(i)&&<text x={26+i*18.8} y="161" fill="#a4aeb9" fontSize="10" textAnchor={i===29?"end":i===0?"start":"middle"}>{d.day.slice(8)+"/"+d.day.slice(5,7)}</text>}</g>)}</svg><p className="af-muted">{total===0?"Belum ada komisi simulasi bernilai positif.":"Komisi berasal dari pesanan uji yang dikonfirmasi admin."}</p></>}<div className="af-note">Tidak ada saldo atau penghasilan asli dari simulasi ini.</div></section>;
}
