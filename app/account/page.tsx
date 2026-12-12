import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Download, Heart, Layers2, Library, Receipt, ShieldCheck } from "lucide-react";
import { getAccount,readWishlist } from "../../lib/account/data";
import { countMyTestOrders } from "../../lib/orders/data";
import { readPublicCatalog } from "../../lib/products/public-catalog";
import { Feedback, ProductCard } from "./_components/ui";

export default async function AccountPage({searchParams}:{searchParams:Promise<{status?:string}>}){
 const [{profile,user},wishlist,products,params,orderCount]=await Promise.all([getAccount(),readWishlist(),readPublicCatalog(),searchParams,countMyTestOrders()]);
 const name=profile.display_name.trim().split(/\s+/)[0]||"kamu";
 const saved=new Set(wishlist?.map(w=>w.product_id)??[]);
 const cards=[
  {label:"Koleksi saya",icon:Library,href:"/account/library",value:"—",note:"Pembelian belum terhubung"},
  {label:"Unduhan",icon:Download,href:"/account/downloads",value:"—",note:"Akses setelah pembayaran"},
  {label:"Wishlist",icon:Heart,href:"/account/wishlist",value:wishlist?String(wishlist.length)+(wishlist.length===100?"+":""):"—",note:"Produk tersimpan"},
  {label:"Transaksi",icon:Receipt,href:"/account/transactions",value:orderCount===null?"—":String(orderCount),note:"Pesanan pengujian"},
 ];
 return <div className="cu-page"><header className="cu-heading"><div><span className="cu-eyebrow">RUANG KREATIF / AKUN SAYA</span><h1>Halo, {name}.</h1><p>Ruang pribadi untuk ide, karya, dan koleksi digitalmu.</p></div><span className="cu-account-status"><ShieldCheck size={15}/>{user.email_confirmed_at?"Email terverifikasi":"Email belum terverifikasi"}</span></header>
 <Feedback status={params.status}/>
 <section className="cu-hero"><div className="cu-hero-copy"><span className="cu-eyebrow"><Layers2 size={14}/> DROPLY LIBRARY</span><h2>Karya berikutnya<br/>dimulai di sini.</h2><p>Temukan inspirasi baru, simpan produk favorit, dan bangun koleksi digitalmu dalam satu ruang.</p><Link className="cu-button cu-primary" href="/#produk">Jelajahi produk <ArrowRight size={16}/></Link></div><div className="cu-hero-art" aria-hidden="true"><div className="cu-art-grid"/><div className="cu-art-orbit"/><div className="cu-art-orbit cu-orbit-two"/><div className="cu-art-card cu-art-back"><BookOpen size={39} strokeWidth={1.2}/><span>DISCOVER / 01</span></div><div className="cu-art-card cu-art-front"><Layers2 size={55} strokeWidth={1.35}/><span>YOUR COLLECTION</span><i/></div><div className="cu-art-chip"><Heart size={18}/></div></div></section>
 <section className="cu-block" aria-label="Ringkasan akun"><div className="cu-section-head"><h2>Ruang milikmu</h2><span>Ringkasan akun</span></div><div className="cu-stats">{cards.map(({label,icon:Icon,href,value,note})=><Link href={href} className="cu-stat" key={href}><div><Icon size={19}/><ArrowUpRight size={14}/></div><span>{label}</span><strong>{value}</strong><small>{note}</small></Link>)}</div></section>
 <section className="cu-block"><div className="cu-section-head"><h2>Temukan sesuatu yang baru</h2><Link href="/#produk" className="cu-text-link">Semua produk <ArrowRight size={14}/></Link></div>{products?.length&&wishlist!==null?<div className="cu-product-grid">{products.slice(0,3).map(p=><ProductCard key={p.id} product={p} saved={saved.has(p.id)} back="overview"/>)}</div>:<div className="cu-panel cu-inline-empty"><BookOpen size={24}/><div><strong>{products===null||wishlist===null?"Koleksi sementara tidak tersedia":"Koleksi segera hadir"}</strong><p>{products===null||wishlist===null?"Periksa koneksi atau migration wishlist.":"Produk yang diterbitkan akan muncul di sini."}</p></div><Link href="/#produk" className="cu-text-link">Buka toko <ArrowRight size={14}/></Link></div>}</section>
 <section className="cu-panel cu-account-strip"><div className="cu-strip-icon"><ShieldCheck size={23}/></div><div><h3>Pengaturan akun</h3><p>Kelola profil dan informasi keamananmu.</p></div><Link className="cu-button" href="/account/profile">Kelola akun <ArrowRight size={15}/></Link></section>
 </div>;
}
