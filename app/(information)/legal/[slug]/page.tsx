import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft,ArrowUpRight,FileText } from "lucide-react";
import { notFound } from "next/navigation";
import { policies,policyLinks,revision } from "../../../../lib/site/policies";
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return Object.keys(policies).map(slug=>({slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;if(!Object.hasOwn(policies,slug))return {};const p=policies[slug];return {title:p.title+" | Droply",description:p.description,robots:{index:false,follow:true}};}
export default async function PolicyPage({params}:Props){
 const {slug}=await params;if(!Object.hasOwn(policies,slug))notFound();const p=policies[slug];
 return <><Link href="/legal" className="info-back"><ArrowLeft size={16}/> Semua dokumen</Link><div className="info-heading"><span className="section-label">DROPLY / LEGAL</span><h1>{p.title}.</h1><p>{p.description}</p><div className="info-revision"><FileText size={15}/> Versi pra-peluncuran · Ditinjau dalam pengembangan {revision}</div></div><div className="info-doc-grid"><aside className="info-toc"><nav aria-label="Daftar isi"><h2>Dalam dokumen ini</h2>{p.sections.map((s,i)=><a key={s.id} href={"#"+s.id}><span>{String(i+1).padStart(2,"0")}</span>{s.title}</a>)}</nav><nav aria-label="Dokumen lain"><h2>Dokumen lain</h2>{policyLinks.filter(l=>l.href!=="/legal/"+slug).map(l=><Link key={l.href} href={l.href}>{l.label}<ArrowUpRight size={12}/></Link>)}</nav></aside><article className="info-document"><p className="info-notice">Versi pengujian, bukan ketentuan transaksi produksi. Hak pengguna berdasarkan hukum tetap berlaku.</p>{p.sections.map((s,i)=><section id={s.id} key={s.id}><h2><span>{String(i+1).padStart(2,"0")}</span>{s.title}</h2>{s.paragraphs.map((text,j)=><p key={j}>{text}</p>)}{s.items&&<ul>{s.items.map(item=><li key={item}>{item}</li>)}</ul>}</section>)}<div className="info-doc-end"><Link href="/help">Pusat bantuan <ArrowUpRight size={14}/></Link><Link href="/contact">Kontak pengelola <ArrowUpRight size={14}/></Link></div></article></div></>;
}
