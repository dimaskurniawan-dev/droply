import {notFound} from "next/navigation";
import {Receipt,Wallet} from "lucide-react";
import {requireAffiliateWorkspace} from "../../../lib/affiliate/data";
const sections={commissions:{title:"Riwayat komisi",description:"Lihat komisi dari penjualan yang memenuhi syarat.",empty:"Komisi belum terhubung",note:"Riwayat komisi akan tersedia setelah pembayaran dan atribusi referral berjalan.",icon:Receipt},wallet:{title:"Dompet affiliate",description:"Saldo dan pencairan penghasilan partner.",empty:"Pencairan belum aktif",note:"Saldo dan penarikan membutuhkan ledger komisi, validasi pembayaran, serta proses pencairan yang aman.",icon:Wallet}} as const;
export default async function Section({params}:{params:Promise<{section:string}>}){
 await requireAffiliateWorkspace();
 const {section}=await params;
 if(!Object.hasOwn(sections,section))notFound();
 const item=sections[section as keyof typeof sections],Icon=item.icon;
 return <div className="af-page"><header className="af-heading"><div><span className="af-kicker">PARTNER FINANCE</span><h1>{item.title}</h1><p>{item.description}</p></div></header><section className="af-panel af-empty"><div className="af-empty-icon"><Icon size={33}/></div><h2>{item.empty}</h2><p>{item.note}</p></section></div>;
}
