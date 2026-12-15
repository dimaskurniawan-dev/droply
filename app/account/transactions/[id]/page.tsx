import { GardaPanel } from "./garda-panel";
import { gardaEnabled } from "../../../../lib/orders/gardapay";
import { createSupabaseServer } from "../../../../lib/supabase/server";
import { QrisPanel } from "./qris-panel";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft,FlaskConical,Receipt,ShieldCheck } from "lucide-react";
import { readMyOrder } from "../../../../lib/orders/data";
import { methodLabels,statusLabels,orderNumber,orderDate,uuidPattern } from "../../../../lib/orders/model";
import { rupiah } from "../../../../lib/products/model";
import { Heading,SubmitButton } from "../../_components/ui";
import { cancelOrder } from "../actions";
import "../orders.css";
export const metadata={title:"Detail pesanan"};
export default async function Detail({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{status?:string}>}){
 const [{id},p]=await Promise.all([params,searchParams]);if(!uuidPattern.test(id))notFound();
 const {order:o,error}=await readMyOrder(id);
 if(error)return <p role="alert">Detail pesanan sementara tidak tersedia.</p>;
 if(!o)notFound();
 const db=await createSupabaseServer();
 const route=o.status==="test_pending"&&o.payment_method==="qris"?await db.rpc("my_test_payment_route",{p_order:o.id}):null;
 const external=route?.data==="gardapay"||(route?.data==="none"&&gardaEnabled());
 return <div className="cu-page"><Heading eyebrow="PESANAN / PENGUJIAN" title="Detail pesanan" description={orderNumber(o.id)} action={<Link className="cu-button" href="/account/transactions"><ArrowLeft size={15}/> Kembali</Link>}/><p className="co-notice"><FlaskConical size={17}/> {o.status==="test_paid"?"Pembayaran simulasi berhasil. Tidak ada uang yang dibayarkan.":"Pesanan uji tercatat. Tidak ada uang yang dibayarkan."}</p>{p.status==="failed"&&<p className="cu-feedback is-error" role="alert">Pesanan tidak dapat dibatalkan atau sudah berubah.</p>}<section className="cu-panel co-detail"><div className="co-detail-head"><span className="cu-strip-icon"><Receipt size={24}/></span><div><h2>{o.product_name}</h2><p>{orderDate(o.created_at)} WIB</p></div><span className="cu-role">{statusLabels[o.status]}</span></div><div className="co-fields"><div><span>Metode uji</span><strong>{methodLabels[o.payment_method]}</strong></div><div><span>Harga normal</span><strong>{rupiah(o.list_price)}</strong></div>{o.total<o.list_price&&<div><span>Diskon</span><strong>−{rupiah(o.list_price-o.total)}</strong></div>}<div><span>Total produk</span><strong>{rupiah(o.total)}</strong></div></div><p className="co-notice"><ShieldCheck size={17}/> Tidak ada tagihan, komisi aktual, atau akses file produk asli dari pesanan uji.</p>{o.status==="test_paid"&&<Link className="cu-button cu-primary" href="/account/library">Buka koleksi uji</Link>}{o.status==="test_pending"&&o.payment_method==="qris"&&(route?.error?<p role="alert">Periksa migration 0016 sebelum melanjutkan.</p>:external?<GardaPanel id={o.id} total={o.total}/>:<QrisPanel id={o.id} total={o.total}/>)} {o.status==="test_pending"&&<form action={cancelOrder}><input type="hidden" name="id" value={o.id}/><SubmitButton label="Batalkan pesanan uji" className="cu-button">Batalkan pesanan uji</SubmitButton></form>}</section></div>;
}
