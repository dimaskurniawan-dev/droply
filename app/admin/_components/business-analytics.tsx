"use client";

import { useId, useState } from "react";
import Link from "next/link";
import type { Analytics, AnalyticsPeriod } from "../../../lib/admin/analytics-model";
import { Activity, ArrowUpRight, BarChart3, CalendarDays, ChartNoAxesCombined, CircleDollarSign, Info, Package, Receipt, ShoppingCart, UsersRound, Wallet } from "lucide-react";
import { Count } from "./count";
import "./business-analytics.css";

const DAY = 86400000;
const periods = ["1", "7", "30", "90", "custom"] as const;
type Period = AnalyticsPeriod;
const periodLabels: Record<Period, string> = { "1": "Hari ini", "7": "7 hari", "30": "30 hari", "90": "90 hari", custom: "Custom" };
const money = (n: number) => "Rp" + Math.round(n).toLocaleString("id-ID");
const dayNumber = (s: string) => Date.parse(s + "T00:00:00Z") / DAY;
const iso = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);
const dateLabel = (n: number) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" }).format(n * DAY);
const fullDate = (n: number) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(n * DAY);
type Point = { start: number; end: number; revenue: number; sales: number };
function aggregate(start:number,end:number,days:Analytics["days"]):Point[]{
 const size=Math.max(1,Math.ceil((end-start+1)/12));
 const points:Point[]=[];
 for(let d=start;d<=end;d+=size){
  const last=Math.min(d+size-1,end);
  const rows=days.filter(r=>dayNumber(r.day)>=d&&dayNumber(r.day)<=last);
  points.push({start:d,end:last,revenue:rows.reduce((s,r)=>s+r.revenue,0),sales:rows.reduce((s,r)=>s+r.sales,0)});
 }
 return points;
}
function Trend({ points, metric, available }: { points: Point[]; metric: "revenue" | "sales"; available: boolean }) {
  const gradientId = useId();
  const [active, setActive] = useState<number | null>(null);
  const index = active !== null && active < points.length ? active : null;
  const W = 720, H = 240, L = 76, R = 20, T = 16, B = 38;
  const width = W - L - R, height = H - T - B;
  const maxValue = Math.max(1, ...points.map(p => p[metric]));
  const step = metric === "revenue" ? Math.max(1000, Math.ceil(maxValue / 4 / 1000) * 1000) : Math.max(1, Math.ceil(maxValue / 4));
  const ceiling = step * 4;
  const x = (i: number) => L + width * (i + .5) / points.length;
  const y = (n: number) => T + height * (1 - n / ceiling);
  const path = points.map((p, i) => (i ? "L" : "M") + x(i) + " " + y(p[metric])).join(" ");
  const area = points.length > 1 ? path + " L" + x(points.length - 1) + " " + (T + height) + " L" + x(0) + " " + (T + height) + " Z" : "";
  const format = (n: number) => metric === "sales" ? String(n) : money(n);
  const axisFormat = (n: number) => metric === "sales" ? String(n) : n >= 1000000 ? (n / 1000000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + " jt" : n ? (n / 1000).toLocaleString("id-ID") + " rb" : "0";
  const selected = index === null ? null : points[index];
  return <div className="ba-chart">
    <div className="ba-chart-frame">
      <svg viewBox={`0 0 ${W} ${H}`} className="ba-plot" role="img" aria-label={metric === "revenue" ? "Grafik omzet uji" : "Grafik jumlah penjualan uji"}>
        <defs><linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#328cff" stopOpacity=".29"/><stop offset="100%" stopColor="#328cff" stopOpacity=".015"/></linearGradient></defs>
        {[0,1,2,3,4].map(i => <g key={i}><line x1={L} y1={y(i*step)} x2={W-R} y2={y(i*step)} stroke="currentColor" opacity=".14" strokeDasharray="4 5"/><text x={L-12} y={y(i*step)+4} textAnchor="end" className="ba-axis">{available ? axisFormat(i*step) : i === 0 ? "0" : ""}</text></g>)}
        {available && metric === "revenue" && <g className="ba-chart-reveal">{area && <path d={area} fill={`url(#${gradientId})`}/>}<path d={path} fill="none" stroke="#438dfa" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>{points.map((p,i)=><circle key={i} cx={x(i)} cy={y(p.revenue)} r={index===i?5:points.length===1?4:2.5} fill="#80b7ff" />)}</g>}
        {available && metric === "sales" && <g className="ba-chart-reveal">{points.map((p,i)=><rect key={i} x={x(i)-Math.min(18,width/points.length*.29)} y={y(p.sales)} width={Math.min(36,width/points.length*.58)} height={height+T-y(p.sales)} rx="4" fill={index===i?"#8ec0ff":"#367fd9"}/>)}</g>}
        {available && index!==null && <line x1={x(index)} x2={x(index)} y1={T} y2={T+height} stroke="#9ec9ff" strokeDasharray="4 4" opacity=".65"/>}
        {points.map((p,i)=>(points.length<=6 || i===0 || i===points.length-1 || i%2===0) && <text key={i} x={x(i)} y={H-13} textAnchor="middle" className="ba-axis">{dateLabel(p.start)}</text>)}
      </svg>
      {available ? <div className="ba-hit-grid" style={{ gridTemplateColumns: `repeat(${points.length}, 1fr)` }} onMouseLeave={()=>setActive(null)}>
        {points.map((p,i)=><button key={p.start} type="button" onMouseEnter={()=>setActive(i)} onFocus={()=>setActive(i)} onBlur={()=>setActive(null)} onClick={()=>setActive(i)} aria-label={fullDate(p.start)+(p.start!==p.end?" sampai "+fullDate(p.end):"")+": "+format(p[metric])}/>)}
      </div> : <div className="ba-chart-empty"><ChartNoAxesCombined size={24}/><strong>Belum ada sumber data</strong><span>Periksa koneksi dan migration analitik.</span></div>}
    </div>
    <div className="ba-chart-detail" aria-live="polite">{selected && available ? <><span>{fullDate(selected.start)}{selected.end!==selected.start?" – "+fullDate(selected.end):""}</span><strong>{format(selected[metric])}</strong></> : <span>{available ? "Arahkan kursor atau pilih titik untuk detail." : "Data analitik belum tersedia."}</span>}</div>
  </div>;
}

const palette=["#438dfa","#94a8d5","#52bfa7","#a58ae8","#e4b36b","#7da8b8"];
export function BusinessAnalytics({today,period,from,to,data}:{today:string;period:Period;from:string;to:string;data:Analytics|null}){
 const [customFrom,setCustomFrom]=useState(from);
 const [customTo,setCustomTo]=useState(to);
 const [metric,setMetric]=useState<"revenue"|"sales">("revenue");
 const start=dayNumber(from),end=dayNumber(to);
 const points=aggregate(start,end,data?.days??[]);
 const show=data!==null;
 const revenue=data?.revenue??0, sales=data?.sales??0,commission=data?.commission??0;
 const stats=[
  {name:"Omzet uji",value:revenue,currency:true,icon:Wallet,note:"Pembayaran simulasi berhasil"},
  {name:"Penjualan uji",value:sales,currency:false,icon:ShoppingCart,note:"Pesanan dikonfirmasi"},
  {name:"Komisi affiliate uji",value:commission,currency:true,icon:UsersRound,note:"Komisi tercatat, bukan estimasi"},
  {name:"Sisa setelah komisi (uji)",value:revenue-commission,currency:true,icon:CircleDollarSign,note:"Belum dikurangi biaya lain"},
  {name:"Rata-rata pesanan uji",value:sales?revenue/sales:0,currency:true,icon:Receipt,note:"Omzet uji / penjualan uji"}
 ];
 const category=(data?.categories??[]).map((c,i)=>({...c,color:palette[i%palette.length]}));
 let offset=0;
 const customValid=Number.isFinite(dayNumber(customFrom))&&Number.isFinite(dayNumber(customTo))&&customFrom<=customTo&&customTo<=today&&dayNumber(customTo)-dayNumber(customFrom)<366;
 const href=(p:Period)=>"/admin?"+new URLSearchParams(p==="custom"?{period:p,from,to}:{period:p})+"#ba-heading";
 return <section className="ad-block ba-section" aria-labelledby="ba-heading">
  <div className="ba-heading"><div><span className="ba-kicker"><Activity size={13}/> PERFORMA BISNIS / TEST</span><h2 id="ba-heading">Analitik penjualan</h2><p>Pantau omzet uji, transaksi, dan performa affiliate dari Supabase.</p></div><Link className="ad-button" href="/admin/orders">Lihat pesanan <ArrowUpRight size={15}/></Link></div>
  <div className="ba-notice ba-notice-demo" role="status"><Info size={16}/><span>{show?"MODE UJI — angka berasal dari pembayaran simulasi yang tersimpan di database, bukan omzet, uang atau saldo asli. Periode dihitung berdasarkan waktu konfirmasi (WIB).":"Analitik belum tersedia. Pastikan migration 0010 telah diterapkan dan koneksi database aktif. Tidak ada angka dummy."}</span></div>
  <div className="ba-period"><div className="ba-segment" aria-label="Periode analitik">{periods.map(p=><Link key={p} href={href(p)} aria-current={period===p?"page":undefined}>{periodLabels[p]}</Link>)}</div><span className="ba-range"><CalendarDays size={14}/>{fullDate(start)}{start!==end?" – "+fullDate(end):""} · WIB</span></div>
  {period==="custom"&&<form className="ba-custom" action="/admin#ba-heading" method="get"><input type="hidden" name="period" value="custom"/><label>Mulai<input name="from" required type="date" value={customFrom} max={customTo||today} onChange={e=>setCustomFrom(e.target.value)}/></label><label>Sampai<input name="to" required type="date" value={customTo} min={customFrom} max={today} onChange={e=>setCustomTo(e.target.value)}/></label><button className="ad-button" disabled={!customValid} type="submit">Terapkan</button>{!customValid&&<p role="alert">Pilih rentang valid, maksimal 366 hari dan tidak melewati hari ini.</p>}</form>}
  <div className="ba-metrics">{stats.map(({name,value,currency,icon:Icon,note})=><article className="ad-stat ba-metric" key={name}><div className="ad-stat-top"><span>{name}</span><Icon size={16}/></div><strong>{show?<>{currency&&"Rp"}<Count value={Math.round(value)}/></>:<span aria-label="Belum tersedia">—</span>}</strong><small>{show?note:"Belum tersedia"}</small></article>)}</div>
  <div className="ba-order-status">{[{name:"Pesanan dibuat",n:data?.created},{name:"Masih menunggu",n:data?.pending},{name:"Dibatalkan",n:data?.cancelled}].map(s=><div key={s.name} className="ad-panel"><span>{s.name}</span><strong>{s.n??"—"}</strong><small>Berdasarkan tanggal pembuatan pesanan</small></div>)}</div>
  <div className="ba-main-grid"><section className="ad-panel ba-panel"><div className="ba-panel-head"><div><h3>Tren penjualan uji</h3><p>{metric==="revenue"?"Omzet uji (IDR)":"Jumlah pesanan uji dikonfirmasi"}</p></div><div className="ba-segment ba-segment-small" aria-label="Jenis grafik"><button type="button" aria-pressed={metric==="revenue"} onClick={()=>setMetric("revenue")}>Omzet</button><button type="button" aria-pressed={metric==="sales"} onClick={()=>setMetric("sales")}>Sales</button></div></div><Trend key={from+to+metric} points={points} metric={metric} available={show}/></section>
  <section className="ad-panel ba-panel"><div className="ba-panel-head"><div><h3>Penjualan per kategori</h3><p>Kategori produk saat ini · pesanan uji berhasil</p></div><BarChart3 size={17}/></div><div className="ba-donut"><svg viewBox="0 0 160 160" role="img" aria-label="Distribusi kategori penjualan uji"><circle cx="80" cy="80" r="62" fill="none" stroke="#262b34" strokeWidth="15"/>{category.map(c=>{const share=sales?c.count/sales*100:0;const dashOffset=-offset;offset+=share;const arc=share===100?100:Math.max(0,share-0.7);return share>0?<circle className="ba-donut-segment" key={c.name} cx="80" cy="80" r="62" pathLength="100" fill="none" stroke={c.color} strokeWidth="15" strokeDasharray={arc+" "+(100-arc)} strokeDashoffset={dashOffset} transform="rotate(-90 80 80)"/>:null;})}</svg><div><strong>{show?<Count value={sales}/>:"—"}</strong><span>Pesanan uji</span></div></div><div className="ba-legend">{category.length?category.map(c=><div key={c.name}><i style={{background:c.color}}/><span>{c.name}</span><strong>{sales?Math.round(c.count/sales*100):0}%</strong></div>):<p className="ba-range">{show?"Belum ada penjualan pada periode ini.":"Data belum tersedia."}</p>}</div></section></div>
  <div className="ba-two-grid">{[{title:"Produk terlaris",sub:"Top 5 · penjualan uji berhasil",icon:Package,rows:data?.products??[]},{title:"Affiliate teratas",sub:"Top 5 · pesanan dengan komisi uji tercatat",icon:UsersRound,rows:data?.affiliates??[]}].map(({title,sub,icon:Icon,rows})=><section className="ad-panel ba-panel" key={title}><div className="ba-panel-head"><div><h3>{title}</h3><p>{sub}</p></div><Icon size={17}/></div>{rows.length?<div className="ba-ranking">{rows.map((r,i)=><div key={r.id}><div><span className="ba-rank-num">{String(i+1).padStart(2,"0")}</span><span>{r.name}</span><strong>{r.sales}</strong></div><div className="ba-track"><i style={{width:r.sales/Math.max(1,rows[0].sales)*100+"%"}}/></div></div>)}</div>:<div className="ba-empty"><Icon size={24}/><strong>{show?"Belum ada penjualan uji":"Data belum tersedia"}</strong><p>Data akan muncul pada periode dengan pembayaran uji berhasil.</p></div>}</section>)}</div>
  <section className="ad-panel ba-panel ba-transactions"><div className="ba-panel-head"><div><h3>Transaksi uji terbaru</h3><p>5 pembayaran uji berhasil terakhir pada periode ini</p></div><ArrowUpRight size={17}/></div><div className="ad-table-scroll"><table className="ad-table"><thead><tr><th>Order ID</th><th>Tanggal konfirmasi</th><th>Produk</th><th>Nominal</th><th>Status</th></tr></thead><tbody>{data?.recent.map(o=><tr key={o.id}><td><code>TEST-{o.id.slice(0,8).toUpperCase()}</code></td><td>{fullDate(dayNumber(o.day))}</td><td>{o.name}</td><td>{money(o.amount)}</td><td><span className="ad-badge ad-badge--green">Berhasil (uji)</span></td></tr>)}</tbody></table></div>{!data?.recent.length&&<div className="ba-empty"><Receipt size={24}/><strong>{show?"Belum ada pembayaran uji":"Data belum tersedia"}</strong></div>}</section>
 </section>;
}
