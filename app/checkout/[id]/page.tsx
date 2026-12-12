import Link from "next/link";
import { randomUUID } from "node:crypto";
import { ArrowLeft,Layers2,LockKeyhole,FlaskConical,ShieldCheck,Package } from "lucide-react";
import { notFound } from "next/navigation";
import { currentAccountUser } from "../../../lib/account/data";
import { readPublicCatalog } from "../../../lib/products/public-catalog";
import { uuidPattern } from "../../../lib/orders/model";
import { rupiah } from "../../../lib/products/model";
import { CheckoutForm } from "./form";
import "./checkout.css";

export const dynamic="force-dynamic";
export const metadata={title:"Checkout | Droply",robots:{index:false,follow:false}};
const errors:Record<string,string>={"security-setup":"Pengamanan checkout belum terkonfigurasi. Hubungi pengelola.",verify:"Verifikasi email sebelum membuat pesanan.",invalid:"Informasi checkout tidak valid.",price:"Harga berubah. Periksa total terbaru sebelum mencoba kembali.",limit:"Batas 30 pesanan uji per 24 jam tercapai.",failed:"Pesanan belum berhasil dibuat. Periksa migration atau ketersediaan produk."};
export default async function Checkout({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{status?:string}>}){
 const [{id},query,user,products]=await Promise.all([params,searchParams,currentAccountUser(),readPublicCatalog()]);
 if(!uuidPattern.test(id))notFound();
 const product=products?.find(p=>p.id===id);
 if(products!==null&&!product)notFound();
 const total=product?product.sale_price??product.price:0;
 return <div className="ck-app"><header className="ck-top"><div className="ck-wrap"><Link href="/" className="ck-brand"><Layers2 size={28}/>droply</Link><span><LockKeyhole size={15}/> Checkout pengujian</span></div></header><main className="ck-wrap ck-main"><Link href={"/#product-"+id} className="ck-back"><ArrowLeft size={16}/> Kembali ke koleksi</Link><div className="ck-heading"><span className="ck-kicker">DROPLY / CHECKOUT</span><h1>Selesaikan pesanan.</h1><p>Satu langkah menuju koleksi digitalmu.</p></div><div className="ck-notice"><FlaskConical size={20}/><div><strong>Mode pengujian — tidak ada pembayaran</strong><p>Pesanan disimpan terpisah dari transaksi asli. Tidak ada tagihan, komisi yang dibayarkan, atau akses unduhan.</p></div></div>
 {query.status&&Object.hasOwn(errors,query.status)&&<p className="ck-error" role="alert">{errors[query.status]}</p>}
 {!product?<section className="ck-panel ck-unavailable"><Package size={28}/><h2>Katalog sementara tidak tersedia</h2><p>Coba muat ulang halaman.</p></section>:<div className="ck-grid"><div className="ck-left"><section className="ck-panel ck-buyer"><span className="ck-step">01 / INFORMASI PEMBELI</span><h2>Akun pembeli</h2>{user?<><strong>{user.email}</strong><p>{user.email_confirmed_at?"Email terverifikasi":"Email belum terverifikasi"}</p></>:<><p>Masuk untuk membuat pesanan uji dan melihat riwayatnya.</p><Link className="action action--primary" href={"/login?"+new URLSearchParams({next:"/checkout/"+id})}>Masuk ke Droply</Link></>}</section><CheckoutForm productId={id} requestId={randomUUID()} total={total} enabled={Boolean(user?.email_confirmed_at)}/></div>
 <aside className="ck-panel ck-summary"><span className="ck-step">RINGKASAN PESANAN</span><div className="ck-product"><img src={product.thumbnail_url} alt={"Cover "+product.name}/><div><span>{product.category}</span><h2>{product.name}</h2><p>Produk digital · 1 lisensi</p></div></div><div className="ck-lines"><div><span>Harga normal</span><strong>{rupiah(product.price)}</strong></div>{product.sale_price!==null&&<div><span>Diskon produk</span><strong className="ck-saving">−{rupiah(product.price-total)}</strong></div>}<div><span>Biaya pembayaran</span><strong>Belum dihitung</strong></div></div><div className="ck-total"><span>Total produk (uji)</span><strong>{rupiah(total)}</strong></div><div className="ck-summary-note"><ShieldCheck size={19}/><p>Harga diverifikasi ulang oleh database. File produk tetap privat sampai pembayaran asli dan kepemilikan terverifikasi.</p></div></aside></div>}
 <nav className="ck-policy-links" aria-label="Informasi checkout"><Link href="/legal/terms">Syarat dan ketentuan</Link><Link href="/legal/refunds">Kebijakan refund</Link><Link href="/help">Pusat bantuan</Link></nav></main><footer className="ck-wrap ck-footer">Droply · Checkout pengujian <Link href="/account/transactions">Riwayat pesanan</Link></footer></div>;
}
