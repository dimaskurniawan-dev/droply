import {Link2,ShieldCheck} from "lucide-react";
import { requireAffiliateWorkspace,readApplication } from "../../../lib/affiliate/data";
import { CopyCode } from "../copy-code";
export const metadata={title:"Referral"};
export default async function Links(){
 const [{profile},{application,available}]=await Promise.all([requireAffiliateWorkspace(),readApplication()]);
 return <div className="af-page"><header className="af-heading"><div><span className="af-kicker">PARTNER TOOLS</span><h1>Referral</h1><p>Identitas unik untuk atribusi penjualan pada tahap berikutnya.</p></div></header><section className="af-panel af-referral"><div className="af-panel-head"><div><h2>Kode partner</h2><p>Hanya untuk akun affiliate yang disetujui</p></div><Link2 size={22}/></div>{profile.role==="affiliate"&&application?.referral_code?<CopyCode code={application.referral_code}/>:<p className="af-muted">{available?"Kode belum tersedia untuk akun ini.":"Migration affiliate belum terhubung."}</p>}<p className="af-note"><ShieldCheck size={16}/> Kode belum merupakan link promosi aktif. Tracking klik, atribusi dan komisi akan diaktifkan setelah sistem transaksi tersedia.</p></section></div>;
}
