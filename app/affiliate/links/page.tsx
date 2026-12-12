import {Link2,ShieldCheck} from "lucide-react";
import { requireAffiliateWorkspace,readApplication } from "../../../lib/affiliate/data";
import { readReferralStats } from "../../../lib/affiliate/referrals";
import { CopyCode } from "../copy-code";
import { ReferralLink,ClickTrend } from "../referral-link";
export const metadata={title:"Referral"};
export default async function Links(){
 const [{profile},{application,available},stats]=await Promise.all([requireAffiliateWorkspace(),readApplication(),readReferralStats()]);
 const code=profile.role==="affiliate"&&application?.status==="approved"?application.referral_code:null;
 return <div className="af-page"><header className="af-heading"><div><span className="af-kicker">PARTNER TOOLS</span><h1>Referral</h1><p>Bagikan tautan partner dan pantau kunjungan yang tercatat.</p></div></header><section className="af-panel af-referral"><div className="af-panel-head"><div><h2>Kode partner</h2><p>Hanya untuk akun affiliate yang disetujui</p></div><Link2 size={22}/></div>{code?<><CopyCode code={code}/><ReferralLink path={"/r/"+code}/></>:<p className="af-muted">{available?"Kode belum tersedia untuk akun ini.":"Migration affiliate belum terhubung."}</p>}<p className="af-note"><ShieldCheck size={16}/> Kunjungan melalui link dicatat secara indikatif. Referensi bertanda tangan berlaku hingga 7 hari dan terikat ke akun pembeli saat digunakan. Komisi asli belum aktif. Link localhost hanya untuk pengujian lokal.</p></section><ClickTrend stats={stats}/></div>;
}
