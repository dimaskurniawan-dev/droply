"use client";
import {useEffect,useState} from "react";
import {useRouter} from "next/navigation";
import {ArrowUpRight,Clock,QrCode,RefreshCw,ShieldCheck} from "lucide-react";
import {rupiah} from "../../../../lib/products/model";
import {syncGardaPayment} from "./garda-actions";
type Result=NonNullable<Awaited<ReturnType<typeof syncGardaPayment>>>;
export function GardaPanel({id,total}:{id:string;total:number}){
 const router=useRouter(),[result,setResult]=useState<Result|null>(null),[error,setError]=useState(false),[retry,setRetry]=useState(0),[now,setNow]=useState(0);
 useEffect(()=>{
  let active=true,timer:ReturnType<typeof setTimeout>|undefined;
  async function check(){
   try{
    const v=await syncGardaPayment(id);if(!active)return;
    if(!v||v.amount!==total){setError(true);return;}
    setError(false);setResult(v);setNow(Date.now());
    if(v.state==="paid"){router.refresh();return;}
    if(v.state==="expired"){router.refresh();return;}
    if(v.state==="pending")timer=setTimeout(check,12000);
   }catch{if(active)setError(true);}
  }
  void check();return()=>{active=false;if(timer)clearTimeout(timer);};
 },[id,total,retry,router]);
 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t);},[]);
 const left=result&&now?Math.max(0,Math.ceil((result.expires-now)/1000)):0;
 const count=String(Math.floor(left/60)).padStart(2,"0")+":"+String(left%60).padStart(2,"0");
 return <section className="co-qris"><div className="co-qris-head"><span className="cu-strip-icon"><QrCode size={22}/></span><div><h2>GardaPay</h2><p>External payment gateway · sandbox</p></div><span className="cu-role">TEST MODE</span></div><div className="co-qris-body"><div className="co-qris-placeholder"><QrCode size={62} strokeWidth={1.25}/><strong>GARDAPAY</strong><small>Bukan QR pembayaran</small></div><div className="co-qris-info"><span>Nominal invoice uji</span><strong>{rupiah(total)}</strong>{result?.state==="pending"&&<p className="co-qris-timer"><Clock size={15}/> {count} tersisa</p>}<p className="co-qris-status" role="status">{error?"Koneksi GardaPay belum berhasil. Periksa konfigurasi dan coba ulang.":!result?"Menyiapkan invoice eksternal...":result.state==="paid"?"Pembayaran uji terverifikasi.":result.state==="expired"?"Invoice kedaluwarsa. Batalkan dan buat pesanan baru.":result.state==="cancelled"?"Pesanan dibatalkan.":"Menunggu pembayaran uji · cek otomatis setiap 12 detik"}</p>{result?.state==="pending"&&!error&&<a className="cu-button cu-primary" href={result.checkoutUrl} target="_blank" rel="noopener noreferrer">Buka checkout GardaPay <ArrowUpRight size={16}/></a>}{error&&<button className="cu-button" type="button" onClick={()=>{setError(false);setRetry(n=>n+1);}}><RefreshCw size={15}/> Coba ulang</button>}<p className="co-qris-note"><ShieldCheck size={16}/> Jangan kirim uang. Simulasi bayar dari dashboard GardaPay.</p></div></div></section>;
}
