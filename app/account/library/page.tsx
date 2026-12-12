import Link from "next/link";
import { FlaskConical,Library,ArrowRight } from "lucide-react";
import { readTestLibrary } from "../../../lib/orders/simulation";
import { Heading,Empty } from "../_components/ui";
export const metadata={title:"Koleksi saya"};
export default async function LibraryPage(){
 const rows=await readTestLibrary();
 return <div className="cu-page"><Heading eyebrow="KOLEKSI PRIBADI / TEST" title="Koleksi saya" description="Koleksi dari pesanan yang dikonfirmasi dalam simulator."/><p className="cu-feedback"><FlaskConical size={15}/> Koleksi uji saja. Tidak memberikan lisensi atau hak akses produk asli.</p>{rows?.length?<div className="cu-product-grid">{rows.map(o=><article key={o.id} className="cu-panel" style={{padding:20}}><span className="cu-strip-icon"><Library size={24}/></span><h2 style={{marginBlock:12,overflowWrap:"anywhere"}}>{o.product_name}</h2><p style={{fontSize:12,color:"var(--cu-dim)"}}>Lisensi simulasi · TEST-{o.id.slice(0,8).toUpperCase()}</p><Link href="/account/downloads" className="cu-text-link" style={{marginTop:15}}>Buka unduhan contoh <ArrowRight size={15}/></Link></article>)}</div>:<section className="cu-panel"><Empty icon="library" title={rows===null?"Koleksi belum tersedia":"Belum ada koleksi uji"} description="Pesanan yang berhasil dikonfirmasi admin akan muncul di sini." link/></section>}</div>;
}
