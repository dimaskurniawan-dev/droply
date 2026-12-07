import { Heart, Package } from "lucide-react";
import { getAccount,readWishlist } from "../../../lib/account/data";
import { readPublicCatalog } from "../../../lib/products/public-catalog";
import { Empty,Feedback,Heading,ProductCard,WishlistButton } from "../_components/ui";
export const metadata={title:"Wishlist"};
export default async function Wishlist({searchParams}:{searchParams:Promise<{status?:string}>}){
 await getAccount();
 const [wishlist,products,params]=await Promise.all([readWishlist(),readPublicCatalog(),searchParams]);
 const byId=new Map((products??[]).map(p=>[p.id,p]));
 const ids=new Set(wishlist?.map(w=>w.product_id)??[]);
 const available=(wishlist??[]).map(w=>byId.get(w.product_id)).filter((p):p is NonNullable<typeof p>=>!!p);
 const unavailable=(wishlist??[]).filter(w=>!byId.has(w.product_id));
 const suggestions=(products??[]).filter(p=>!ids.has(p.id)).slice(0,6);
 return <div className="cu-page"><Heading eyebrow="KOLEKSI PRIBADI" title="Wishlist" description="Simpan inspirasi dan produk yang ingin kamu miliki nanti."/><Feedback status={params.status}/>{wishlist===null||products===null?<section className="cu-panel"><Empty icon={Heart} title="Wishlist belum tersedia" description="Periksa koneksi database dan migration wishlist, lalu muat ulang."/></section>:<>
 {available.length>0?<div className="cu-product-grid">{available.map(p=><ProductCard key={p.id} product={p} saved back="wishlist"/>)}</div>:<section className="cu-panel"><Empty icon={Heart} title="Simpan sesuatu yang kamu suka" description="Pilih ikon hati pada rekomendasi produk untuk menyimpannya ke wishlist."/></section>}
 {unavailable.length>0&&<section className="cu-panel cu-unavailable"><h2>Produk tidak tersedia di katalog saat ini</h2>{unavailable.map(w=><div key={w.product_id}><Package size={17}/><span>Produk tersimpan</span><WishlistButton id={w.product_id} saved/></div>)}</section>}
 {suggestions.length>0&&<section className="cu-block"><div className="cu-section-head"><h2>Eksplorasi koleksi</h2><span>Simpan yang kamu suka</span></div><div className="cu-product-grid">{suggestions.map(p=><ProductCard key={p.id} product={p} saved={false} back="wishlist"/>)}</div></section>}
 </>}</div>;
}
