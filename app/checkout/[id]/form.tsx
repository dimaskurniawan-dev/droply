"use client";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowRight,CheckCircle2,Landmark,LoaderCircle,QrCode,Wallet } from "lucide-react";
import { createOrder } from "./actions";
import { type Method } from "../../../lib/orders/model";
import { rupiah } from "../../../lib/products/model";
const options=[{id:"qris",label:"QRIS",note:"Pratinjau pembayaran QR",icon:QrCode},{id:"va",label:"Virtual account",note:"Pratinjau transfer bank",icon:Landmark},{id:"wallet",label:"E-wallet",note:"Pratinjau dompet digital",icon:Wallet}] as const;
function Submit({enabled}:{enabled:boolean}){const {pending}=useFormStatus();return <button type="submit" className="action action--primary ck-submit" disabled={!enabled||pending}>{pending?<><LoaderCircle className="ck-spin" size={17}/> Membuat pesanan...</>:<>Buat pesanan uji <ArrowRight size={17}/></>}</button>;}
export function CheckoutForm({productId,requestId,total,enabled}:{productId:string;requestId:string;total:number;enabled:boolean}){
 const [method,setMethod]=useState<Method>("qris");
 return <form action={createOrder} className="ck-panel ck-form"><input type="hidden" name="product_id" value={productId}/><input type="hidden" name="request_id" value={requestId}/><input type="hidden" name="expected_total" value={total}/><span className="ck-step">02 / METODE PEMBAYARAN</span><h2>Pilih metode</h2><p>Hanya pilihan simulasi; tidak membuat QR, rekening, atau tagihan.</p><fieldset><legend className="sr-only">Metode pembayaran uji</legend>{options.map(({id,label,note,icon:Icon})=><label key={id} className={"ck-method"+(method===id?" is-active":"")}><input type="radio" name="method" value={id} checked={method===id} onChange={()=>setMethod(id)}/><span className="ck-method-icon"><Icon size={23}/></span><span><strong>{label}</strong><small>{note}</small></span>{method===id&&<CheckCircle2 size={18} className="ck-selected"/>}</label>)}</fieldset><div className="ck-submit-total"><span>Nominal simulasi</span><strong>{rupiah(total)}</strong></div><Submit enabled={enabled}/><small className="ck-footnote">{enabled?"Tidak ada uang yang dipotong.":"Masuk dengan akun terverifikasi untuk melanjutkan."}</small></form>;
}
