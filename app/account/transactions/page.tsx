import Link from "next/link";
import { ArrowRight,ChevronLeft,ChevronRight,FlaskConical } from "lucide-react";
import { readMyOrders,pageSize } from "../../../lib/orders/data";
import { methodLabels,statusLabels,orderNumber,orderDate } from "../../../lib/orders/model";
import { rupiah } from "../../../lib/products/model";
import { Empty,Heading } from "../_components/ui";
import "./orders.css";
export const metadata={title:"Transaksi"};
export default async function Transactions({searchParams}:{searchParams:Promise<{page?:string}>}){
 const p=Number((await searchParams).page??1),page=Number.isSafeInteger(p)&&p>0?Math.min(p,100000):1;
 const result=await readMyOrders(page);
 return <div className="cu-page"><Heading eyebrow="KOLEKSI PRIBADI" title="Riwayat transaksi" description="Pantau pesanan dan status checkout pengujian." action={<Link className="cu-button" href="/#produk">Jelajahi produk <ArrowRight size={15}/></Link>}/><p className="co-notice"><FlaskConical size={17}/> Semua pesanan di sini adalah pengujian. Tidak ada pembayaran atau hak unduh produk asli.</p><section className="cu-panel co-list">{result?.rows.length?result.rows.map(o=><Link className="co-row" key={o.id} href={"/account/transactions/"+o.id}><div><strong>{o.product_name}</strong><small>{orderNumber(o.id)}</small><small>{orderDate(o.created_at)} WIB · {methodLabels[o.payment_method]}</small></div><div className="co-row-end"><strong>{rupiah(o.total)}</strong><span className="cu-role">{statusLabels[o.status]}</span><ArrowRight size={16}/></div></Link>):<Empty icon="transactions" title={result?"Belum ada pesanan uji":"Pesanan belum tersedia"} description={result?"Buka katalog dan buat pesanan pengujian untuk melihat riwayat di sini.":"Periksa migration checkout dan koneksi database."} link/>}{result&&<div className="co-pages"><span>{result.count} pesanan · Halaman {page}</span><div>{page>1&&<Link href={"?page="+(page-1)}><ChevronLeft size={15}/> Sebelumnya</Link>}{page*pageSize<result.count&&<Link href={"?page="+(page+1)}>Berikutnya <ChevronRight size={15}/></Link>}</div></div>}</section></div>;
}
