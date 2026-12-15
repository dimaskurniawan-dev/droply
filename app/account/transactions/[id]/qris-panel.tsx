"use client";
import { useEffect,useState } from "react";
import { useRouter } from "next/navigation";
import { QrCode,RefreshCw,ShieldCheck,Clock } from "lucide-react";
import { rupiah } from "../../../../lib/products/model";
import type { QrisCreateResult,QrisCheckResult } from "../../../../lib/orders/qris-simulator";
import { createQrisSimulation,checkQrisSimulation } from "./qris-actions";
export function QrisPanel({id,total}:{id:string;total:number}){
 const router=useRouter();
 const [invoice,setInvoice]=useState<QrisCreateResult|null>(null);
 const [state,setState]=useState<"loading"|"pending"|"paid"|"expired"|"cancelled"|"error">("loading");
 const [receipt,setReceipt]=useState<QrisCheckResult|null>(null);
 const [retry,setRetry]=useState(0);
 const [now,setNow]=useState(0);
 useEffect(()=>{
  let active=true;let timer:ReturnType<typeof setTimeout>|undefined;
  const tick=async()=>{
   try{
    const result=await checkQrisSimulation(id);
    if(!active)return;
    if(!result){setState("error");return;}
    if(result.paid&&result.transaction.amount!==total){setState("error");return;}
    setState(result.state);setReceipt(result);
    if(result.paid){router.refresh();return;}
    if(result.state==="pending")timer=setTimeout(tick,12000);
   }catch{if(active)setState("error");}
  };
  const start=async()=>{
   setState("loading");
   try{
    const result=await createQrisSimulation(id);
    if(!active)return;
    if(!result||result.data.amount!==total){
     // A concurrent poll may already have settled the order.
     await tick();return;
    }
    setInvoice(result);setNow(Date.now());await tick();
   }catch{if(active)setState("error");}
  };
  void start();
  return ()=>{active=false;if(timer)clearTimeout(timer);};
 },[id,total,retry,router]);
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return ()=>clearInterval(timer);},[]);
 const left=invoice&&now?Math.max(0,Math.ceil((Date.parse(invoice.data.expires_at)-now)/1000)):0;
 const count=String(Math.floor(left/60)).padStart(2,"0")+":"+String(left%60).padStart(2,"0");
 return <section className="co-qris"><div className="co-qris-head"><span className="cu-strip-icon"><QrCode size={22}/></span><div><h2>QRIS Gateway</h2><p>Payment sandbox · simulasi lokal</p></div><span className="cu-role">TEST MODE</span></div><div className="co-qris-body"><div className="co-qris-placeholder" aria-label="Ilustrasi QRIS, tidak dapat digunakan untuk membayar"><QrCode size={62} strokeWidth={1.25}/><strong>SIMULASI</strong><small>Bukan QR pembayaran</small></div><div className="co-qris-info"><span>Total tagihan uji</span><strong>{rupiah(total)}</strong>{invoice&&<p className="co-qris-timer"><Clock size={15}/> {count} tersisa</p>}<p role="status" className="co-qris-status">{state==="loading"?"Menyiapkan invoice...":state==="pending"?"Menunggu pembayaran uji · cek otomatis setiap 12 detik":state==="paid"?"Pembayaran uji berhasil":state==="expired"?"Invoice kedaluwarsa. Buat pesanan uji baru.":state==="cancelled"?"Pesanan dibatalkan.":"Gateway simulasi belum tersedia. Periksa migration atau coba ulang."}</p>{receipt?.paid&&<small>{receipt.transaction.transactionId}</small>}{state==="error"&&<button type="button" className="cu-button" onClick={()=>setRetry(n=>n+1)}><RefreshCw size={15}/> Coba ulang</button>}<p className="co-qris-note"><ShieldCheck size={16}/> Jangan kirim uang. Admin memicu pembayaran simulasi dari dashboard.</p></div></div></section>;
}
