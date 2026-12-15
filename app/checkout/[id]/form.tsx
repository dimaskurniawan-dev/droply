"use client";
import { useFormStatus } from "react-dom";
import { ArrowRight,CheckCircle2,LoaderCircle,QrCode } from "lucide-react";
import { createOrder } from "./actions";
import { rupiah } from "../../../lib/products/model";
function Submit({enabled}:{enabled:boolean}){const {pending}=useFormStatus();return <button type="submit" className="action action--primary ck-submit" disabled={!enabled||pending}>{pending?<><LoaderCircle className="ck-spin" size={17}/> Membuat pesanan...</>:<>Buat pesanan uji <ArrowRight size={17}/></>}</button>;}
export function CheckoutForm({productId,requestId,total,enabled}:{productId:string;requestId:string;total:number;enabled:boolean}){
 return <form action={createOrder} className="ck-panel ck-form"><input type="hidden" name="product_id" value={productId}/><input type="hidden" name="request_id" value={requestId}/><input type="hidden" name="expected_total" value={total}/><span className="ck-step">02 / METODE PEMBAYARAN</span><h2>Bayar dengan QRIS</h2><p>QRIS adalah metode yang direncanakan untuk peluncuran. Saat ini hanya pesanan simulasi; kode pembayaran asli belum tersedia.</p><input type="hidden" name="method" value="qris"/><div className="ck-method is-active"><span className="ck-method-icon"><QrCode size={23}/></span><span><strong>QRIS</strong><small>Simulasi · pembayaran belum aktif</small></span><CheckCircle2 size={18} className="ck-selected" aria-hidden="true"/></div><div className="ck-submit-total"><span>Nominal simulasi</span><strong>{rupiah(total)}</strong></div><Submit enabled={enabled}/><small className="ck-footnote">{enabled?"Tidak ada uang yang dipotong.":"Masuk dengan akun terverifikasi untuk melanjutkan."}</small></form>;
}
