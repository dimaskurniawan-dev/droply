import Link from "next/link";
import { ArrowUpRight,FileText,ShieldCheck,RotateCcw,Waypoints } from "lucide-react";
import { policyLinks,policies } from "../../../lib/site/policies";
export const metadata={title:"Legal | Droply"};
const icons=[FileText,ShieldCheck,RotateCcw,Waypoints];
export default function LegalIndex(){
 return <><div className="info-heading"><span className="section-label">DROPLY / LEGAL</span><h1>Ketentuan layanan.</h1><p>Informasi tentang penggunaan Droply, data pribadi, pengembalian dana, dan kemitraan.</p></div><p className="info-notice">Dokumen pra-peluncuran. Pembayaran dan pencairan asli belum tersedia.</p><div className="info-cards">{policyLinks.map((p,i)=>{const Icon=icons[i];return <Link className="info-card" href={p.href} key={p.href}><span className="info-icon"><Icon size={23}/></span><ArrowUpRight className="info-card-arrow" size={17}/><h2>{p.label}</h2><p>{policies[p.href.split("/").at(-1)!].description}</p></Link>})}</div></>;
}
