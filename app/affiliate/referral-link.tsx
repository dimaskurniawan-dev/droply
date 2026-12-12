"use client";
import { useState,useId } from "react";
import { Check,Copy,MousePointer2,ChartNoAxesCombined } from "lucide-react";
import type { ReferralStats } from "../../lib/affiliate/referrals";
import "./referrals.css";

export function ReferralLink({path}:{path:string}){
 const [state,setState]=useState<"idle"|"copied"|"failed">("idle");
 const [full,setFull]=useState("");
 async function copy(){
  const url=new URL(path,window.location.origin).href;
  setFull(url);
  try{await navigator.clipboard.writeText(url);setState("copied");}
  catch{setState("failed");}
 }
 return <div className="af-share"><span>Tautan promosi</span><div className="af-code"><code>{full||path}</code><button type="button" className="af-button" onClick={copy}>{state==="copied"?<Check size={15}/>:<Copy size={15}/>} {state==="copied"?"Tersalin":"Salin link"}</button></div><small role="status">{state==="failed"?"Salin URL lengkap di atas secara manual.":state==="copied"?"URL lengkap berhasil disalin.":"Link menggunakan alamat website saat ini."}</small></div>;
}
export function ClickTrend({stats}:{stats:ReferralStats|null}){
 const [active,setActive]=useState<number|null>(null);
 const gradient=useId();
 const days=stats?.days??[];
 const max=Math.max(4,...days.map(d=>d.visits)),step=Math.ceil(max/4),ceiling=step*4;
 const selected=active===null?null:days[active];
 const x=(i:number)=>45+i*18.9,y=(n:number)=>145-125*n/ceiling;
 const label=(day:string)=>new Intl.DateTimeFormat("id-ID",{day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(day+"T00:00:00Z"));
 return <section className="af-panel af-click-panel"><div className="af-panel-head"><div><h2>Kunjungan referral</h2><p>30 hari terakhir · WIB · bukan jumlah pengunjung unik</p></div><MousePointer2 size={20}/></div>
 {stats===null?<div className="af-click-empty"><ChartNoAxesCombined size={26}/><strong>Statistik belum tersedia</strong><small>Gunakan akun affiliate yang telah disetujui dan terapkan migration.</small></div>:<><strong className="af-click-total">{stats.total.toLocaleString("id-ID")}</strong><div className="af-click-chart"><svg viewBox="0 0 610 180" role="img" aria-label={"Grafik "+stats.total+" kunjungan referral selama 30 hari"}>
 <defs><linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8de9d0"/><stop offset="100%" stopColor="#3c8277"/></linearGradient></defs>
 {[0,1,2,3,4].map(i=><g key={i}><line x1="35" x2="605" y1={y(i*step)} y2={y(i*step)} stroke="#53625e" opacity=".45" strokeDasharray="4 5"/><text x="27" y={y(i*step)+4} textAnchor="end" fill="#a4aeb9" fontSize="10">{i*step}</text></g>)}
 {days.map((d,i)=><g key={d.day}>{d.visits>0&&<rect x={x(i)-6} y={y(d.visits)} width="12" height={145-y(d.visits)} rx="3" fill={active===i?"#d0fff4":`url(#${gradient})`}/>}{((i%7===0&&i<28)||i===29)&&<text x={x(i)} y="166" textAnchor="middle" fontSize="9" fill="#a4aeb9">{label(d.day)}</text>}</g>)}
 </svg><div className="af-click-targets" onMouseLeave={()=>setActive(null)}>{days.map((d,i)=><button type="button" key={d.day} onFocus={()=>setActive(i)} onBlur={()=>setActive(null)} onMouseEnter={()=>setActive(i)} onClick={()=>setActive(i)} aria-label={label(d.day)+": "+d.visits+" kunjungan"}/>)}</div></div><div className="af-click-detail" aria-live="polite">{selected?label(selected.day)+" · "+selected.visits+" kunjungan":stats.total?"Pilih hari untuk melihat detail.":"Belum ada kunjungan tercatat."}</div></>}
 <p className="af-note">Kunjungan browser yang sama untuk partner dan produk yang sama dihitung sekali per hari. Bot, perangkat lain, atau penghapusan cookie dapat memengaruhi angka; statistik ini tidak menentukan komisi.</p></section>;
}
