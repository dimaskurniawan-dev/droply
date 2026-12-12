import Link from "next/link";
import {ArrowUpRight,Package} from "lucide-react";
import { ReferralLink } from "../referral-link";
import { requireAffiliateWorkspace,readApplication,readAffiliateProducts } from "../../../lib/affiliate/data";
import { rupiah } from "../../../lib/products/model";
export const metadata={title:"Produk"};
export default async function Products(){
 const [products,{profile},{application}]=await Promise.all([readAffiliateProducts(),requireAffiliateWorkspace(),readApplication()]);
 const code=profile.role==="affiliate"&&application?.status==="approved"?application.referral_code:null;
 return <div className="af-page"><header className="af-heading"><div><span className="af-kicker">PARTNER MARKETPLACE</span><h1>Produk promosi</h1><p>Katalog terbit dan pengaturan komisi yang ditentukan admin.</p></div></header><p className="af-preview">Komisi di bawah adalah estimasi per penjualan berdasarkan harga saat ini, bukan penghasilan atau janji pembayaran. Klik referral sudah dapat dicatat; komisi belum aktif.</p>
 {products?.length?<div className="af-products">{products.map(p=><article className="af-panel af-product" key={p.id}><div className="af-product-cover"><img src={p.thumbnail_url} alt={"Cover "+p.name} loading="lazy"/></div><div className="af-product-body"><span className="af-kicker">{p.category}</span><h2>{p.name}</h2><p>{rupiah(p.sale_price??p.price)}</p><div className="af-product-rate"><div><small>Komisi produk</small><strong>{p.commission_percent}%</strong></div><div><small>Estimasi per penjualan</small><strong>{rupiah(Math.floor((p.sale_price??p.price)*p.commission_percent/100))}</strong></div></div>{code&&<ReferralLink path={"/r/"+code+"?product="+p.id}/>}<Link href={"/#product-"+p.id} className="af-link">Lihat produk <ArrowUpRight size={14}/></Link></div></article>)}</div>:<section className="af-panel af-empty"><Package size={34}/><h2>{products===null?"Katalog belum tersedia":"Belum ada produk promosi"}</h2><p>{products===null?"Periksa migration atau koneksi database.":"Produk yang diterbitkan admin akan muncul di sini."}</p></section>}</div>;
}
