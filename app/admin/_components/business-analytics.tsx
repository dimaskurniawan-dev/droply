"use client";

import { useId, useState } from "react";
import { Activity, ArrowUpRight, BarChart3, CalendarDays, ChartNoAxesCombined, CircleDollarSign, Eye, Info, Package, Receipt, ShoppingCart, UsersRound, Wallet } from "lucide-react";
import { Count } from "./count";
import "./business-analytics.css";

const DAY = 86400000;
const periods = ["1", "7", "30", "90", "custom"] as const;
type Period = typeof periods[number];
const periodLabels: Record<Period, string> = { "1": "Hari ini", "7": "7 hari", "30": "30 hari", "90": "90 hari", custom: "Custom" };
const money = (n: number) => "Rp" + Math.round(n).toLocaleString("id-ID");
const dayNumber = (s: string) => Date.parse(s + "T00:00:00Z") / DAY;
const iso = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);
const dateLabel = (n: number) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", timeZone: "UTC" }).format(n * DAY);
const fullDate = (n: number) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(n * DAY);
type Point = { start: number; end: number; revenue: number; sales: number };
const products = [
  { name: "Creator Starter Kit", category: "Template", price: 49000, color: "#438dfa" },
  { name: "Digital Business Playbook", category: "E-book", price: 79000, color: "#94a8d5" },
  { name: "Productivity OS", category: "Template", price: 39000, color: "#438dfa" },
  { name: "Brand Design Essentials", category: "Aset desain", price: 99000, color: "#52bfa7" },
] as const;
type Order = { id: string; day: number; product: number; amount: number; affiliate: number | null; commission: number };
const affiliates = ["Affiliate A", "Affiliate B", "Affiliate C"];
// Synthetic orders exist only in this client-side, explicitly labelled preview.
// Never use this generator as a production analytics source.
function previewOrders(start: number, end: number): Order[] {
  const result: Order[] = [];
  for (let day = start; day <= end; day++) {
    const seed = Math.abs(day);
    const volume = 2 + ((seed * 17 + Math.floor(seed / 7) * 5) % 13);
    for (let i = 0; i < volume; i++) {
      const product = (seed + i * 3) % products.length;
      const amount = products[product].price;
      const affiliate = (seed + i) % 4 === 0 ? null : (seed + i * 2) % affiliates.length;
      result.push({ id: "DEMO-" + day + "-" + i, day, product, amount, affiliate, commission: affiliate === null ? 0 : amount * .4 });
    }
  }
  return result;
}
function aggregate(start: number, end: number, orders: Order[]): Point[] {
  const size = Math.max(1, Math.ceil((end - start + 1) / 12));
  const points: Point[] = [];
  for (let d = start; d <= end; d += size) {
    const last = Math.min(d + size - 1, end);
    const rows = orders.filter(o => o.day >= d && o.day <= last);
    points.push({ start: d, end: last, revenue: rows.reduce((s, o) => s + o.amount, 0), sales: rows.length });
  }
  return points;
}
function Trend({ points, metric, preview }: { points: Point[]; metric: "revenue" | "sales"; preview: boolean }) {
  const gradientId = useId();
  const [active, setActive] = useState<number | null>(null);
  const index = active !== null && active < points.length ? active : null;
  const W = 720, H = 240, L = 76, R = 20, T = 16, B = 38;
  const width = W - L - R, height = H - T - B;
  const maxValue = Math.max(1, ...points.map(p => p[metric]));
  const step = metric === "revenue" ? Math.max(100000, Math.ceil(maxValue / 4 / 100000) * 100000) : Math.max(1, Math.ceil(maxValue / 4));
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
      <svg viewBox={`0 0 ${W} ${H}`} className="ba-plot" role="img" aria-label={metric === "revenue" ? "Grafik omzet" : "Grafik jumlah penjualan"}>
        <defs><linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#328cff" stopOpacity=".29"/><stop offset="100%" stopColor="#328cff" stopOpacity=".015"/></linearGradient></defs>
        {[0,1,2,3,4].map(i => <g key={i}><line x1={L} y1={y(i*step)} x2={W-R} y2={y(i*step)} stroke="currentColor" opacity=".14" strokeDasharray="4 5"/><text x={L-12} y={y(i*step)+4} textAnchor="end" className="ba-axis">{preview ? axisFormat(i*step) : i === 0 ? "0" : ""}</text></g>)}
        {preview && metric === "revenue" && <g className="ba-chart-reveal">{area && <path d={area} fill={`url(#${gradientId})`}/>}<path d={path} fill="none" stroke="#438dfa" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>{points.map((p,i)=><circle key={i} cx={x(i)} cy={y(p.revenue)} r={index===i?5:points.length===1?4:2.5} fill="#80b7ff" />)}</g>}
        {preview && metric === "sales" && <g className="ba-chart-reveal">{points.map((p,i)=><rect key={i} x={x(i)-Math.min(18,width/points.length*.29)} y={y(p.sales)} width={Math.min(36,width/points.length*.58)} height={height+T-y(p.sales)} rx="4" fill={index===i?"#8ec0ff":"#367fd9"}/>)}</g>}
        {preview && index!==null && <line x1={x(index)} x2={x(index)} y1={T} y2={T+height} stroke="#9ec9ff" strokeDasharray="4 4" opacity=".65"/>}
        {points.map((p,i)=>(points.length<=6 || i===0 || i===points.length-1 || i%2===0) && <text key={i} x={x(i)} y={H-13} textAnchor="middle" className="ba-axis">{dateLabel(p.start)}</text>)}
      </svg>
      {preview ? <div className="ba-hit-grid" style={{ gridTemplateColumns: `repeat(${points.length}, 1fr)` }} onMouseLeave={()=>setActive(null)}>
        {points.map((p,i)=><button key={p.start} type="button" onMouseEnter={()=>setActive(i)} onFocus={()=>setActive(i)} onBlur={()=>setActive(null)} onClick={()=>setActive(i)} aria-label={fullDate(p.start)+(p.start!==p.end?" sampai "+fullDate(p.end):"")+": "+format(p[metric])}/>)}
      </div> : <div className="ba-chart-empty"><ChartNoAxesCombined size={24}/><strong>Belum ada sumber data</strong><span>Grafik aktif setelah integrasi transaksi.</span></div>}
    </div>
    <div className="ba-chart-detail" aria-live="polite">{selected && preview ? <><span>{fullDate(selected.start)}{selected.end!==selected.start?" – "+fullDate(selected.end):""}</span><strong>{format(selected[metric])}</strong></> : <span>{preview ? "Arahkan kursor atau pilih titik untuk detail." : "Periode dipilih, data transaksi belum terhubung."}</span>}</div>
  </div>;
}

export function BusinessAnalytics({ today }: { today: string }) {
  const todayNum = dayNumber(today);
  const [period, setPeriod] = useState<Period>("30");
  const [from, setFrom] = useState(iso(todayNum-29));
  const [to, setTo] = useState(today);
  const [preview, setPreview] = useState(false);
  const [metric, setMetric] = useState<"revenue"|"sales">("revenue");
  const start = period === "custom" ? dayNumber(from) : todayNum - Number(period) + 1;
  const end = period === "custom" ? dayNumber(to) : todayNum;
  const valid = Number.isFinite(start) && Number.isFinite(end) && end >= start && end <= todayNum && end-start < 366;
  const orders = preview && valid ? previewOrders(start,end) : [];
  const points = valid ? aggregate(start,end,orders) : [];
  const revenue = orders.reduce((s,o)=>s+o.amount,0);
  const commission = orders.reduce((s,o)=>s+o.commission,0);
  const show = preview && valid;
  const stats = [
    { name:"Total omzet", value:revenue, currency:true, icon:Wallet, note:"Penjualan kotor" },
    { name:"Total penjualan", value:orders.length, currency:false, icon:ShoppingCart, note:"Pesanan dibayar" },
    { name:"Komisi affiliate", value:commission, currency:true, icon:UsersRound, note:"Simulasi komisi 40%" },
    { name:"Pendapatan setelah komisi", value:revenue-commission, currency:true, icon:CircleDollarSign, note:"Belum dikurangi biaya lain" },
    { name:"Rata-rata pesanan", value:orders.length?revenue/orders.length:0, currency:true, icon:Receipt, note:"Omzet / pesanan" },
  ];
  const ranking = products.map((p,i)=>({...p, sales:orders.filter(o=>o.product===i).length})).sort((a,b)=>b.sales-a.sales);
  const category = ["Template","E-book","Aset desain"].map((name,i)=>({name,color:["#438dfa","#94a8d5","#52bfa7"][i],count:orders.filter(o=>products[o.product].category===name).length}));
  const affiliateRanking = affiliates.map((name,i)=>({name,sales:orders.filter(o=>o.affiliate===i).length})).sort((a,b)=>b.sales-a.sales);
  const recent = orders.slice(-5).reverse();
  let offset=0;
  return <section className="ad-block ba-section" aria-labelledby="ba-heading">
    <div className="ba-heading"><div><span className="ba-kicker"><Activity size={13}/> PERFORMA BISNIS</span><h2 id="ba-heading">Analitik penjualan</h2><p>Pantau omzet, transaksi, dan performa affiliate.</p></div><button type="button" className={`ad-button ba-preview ${preview?"is-on":""}`} aria-pressed={preview} onClick={()=>setPreview(p=>!p)}><Eye size={15}/>{preview?"Keluar simulasi":"Pratinjau simulasi"}</button></div>
    <div className={`ba-notice ${preview?"ba-notice-demo":""}`} role="status"><Info size={16}/><span>{preview?"MODE SIMULASI — semua angka, produk, affiliate dan transaksi di bagian analitik adalah contoh. Tidak tersimpan ke database.":"Data bisnis belum terhubung. Statistik akun di bawah tetap berasal dari database. Aktifkan simulasi untuk melihat desain grafik."}</span></div>
    <div className="ba-period"><div className="ba-segment" aria-label="Periode analitik">{periods.map(p=><button key={p} type="button" aria-pressed={period===p} onClick={()=>setPeriod(p)}>{periodLabels[p]}</button>)}</div><span className="ba-range"><CalendarDays size={14}/>{valid?fullDate(start)+(start===end?"":" – "+fullDate(end)):"Periode tidak valid"} · WIB</span></div>
    {period==="custom" && <div className="ba-custom"><label>Mulai<input type="date" value={from} max={to||today} onChange={e=>setFrom(e.target.value)}/></label><label>Sampai<input type="date" value={to} min={from} max={today} onChange={e=>setTo(e.target.value)}/></label>{!valid&&<p role="alert">Pilih rentang valid, maksimal 366 hari dan tidak melewati hari ini.</p>}</div>}
    <div className="ba-metrics">{stats.map(({name,value,currency,icon:Icon,note})=><article className="ad-stat ba-metric" key={name}><div className="ad-stat-top"><span>{name}</span><Icon size={16}/></div><strong>{show?<>{currency&&"Rp"}<Count value={Math.round(value)}/></>:<span aria-label="Belum tersedia">—</span>}</strong><small>{show?note:"Belum tersedia"}</small></article>)}</div>
    <div className="ba-main-grid">
      <section className="ad-panel ba-panel"><div className="ba-panel-head"><div><h3>Tren penjualan</h3><p>{metric==="revenue"?"Omzet kotor (IDR)":"Jumlah pesanan dibayar"}</p></div><div className="ba-segment ba-segment-small" aria-label="Jenis grafik"><button type="button" aria-pressed={metric==="revenue"} onClick={()=>setMetric("revenue")}>Omzet</button><button type="button" aria-pressed={metric==="sales"} onClick={()=>setMetric("sales")}>Sales</button></div></div>{valid?<Trend key={period+from+to+metric+preview} points={points} metric={metric} preview={show}/>:<div className="ba-empty"><CalendarDays size={24}/><p>Pilih periode yang valid.</p></div>}</section>
      <section className="ad-panel ba-panel"><div className="ba-panel-head"><div><h3>Penjualan per kategori</h3><p>Distribusi jumlah pesanan</p></div><BarChart3 size={17}/></div><div className="ba-donut"><svg viewBox="0 0 160 160" role="img" aria-label={show?"Distribusi penjualan kategori simulasi":"Data kategori belum tersedia"}><circle cx="80" cy="80" r="62" fill="none" stroke="#262b34" strokeWidth="15"/>{show&&category.map(c=>{const share=orders.length?c.count/orders.length*100:0;const dashOffset=-offset;offset+=share;return share>0?<circle className="ba-donut-segment" key={c.name} cx="80" cy="80" r="62" pathLength="100" fill="none" stroke={c.color} strokeWidth="15" strokeDasharray={`${Math.max(0,share-1)} ${100-Math.max(0,share-1)}`} strokeDashoffset={dashOffset} transform="rotate(-90 80 80)"/>:null;})}</svg><div><strong>{show?<Count value={orders.length}/>:"—"}</strong><span>{show?"Pesanan":"Belum ada data"}</span></div></div><div className="ba-legend">{category.map(c=><div key={c.name}><i style={{background:c.color}}/><span>{c.name}</span><strong>{show?Math.round(c.count/orders.length*100)+"%":"—"}</strong></div>)}</div></section>
    </div>
    <div className="ba-two-grid">
      {[{title:"Produk terlaris",sub:"Berdasarkan jumlah pesanan",icon:Package,rows:ranking},{title:"Affiliate teratas",sub:"Penjualan melalui referral",icon:UsersRound,rows:affiliateRanking}].map(({title,sub,icon:Icon,rows})=><section className="ad-panel ba-panel" key={title}><div className="ba-panel-head"><div><h3>{title}</h3><p>{sub}</p></div><Icon size={17}/></div>{show?<div className="ba-ranking">{rows.map((r,i)=><div key={r.name}><div><span className="ba-rank-num">{String(i+1).padStart(2,"0")}</span><span>{r.name}</span><strong>{r.sales}</strong></div><div className="ba-track"><i style={{width:`${r.sales/Math.max(1,rows[0].sales)*100}%`}}/></div></div>)}</div>:<div className="ba-empty"><Icon size={24}/><strong>Belum tersedia</strong><p>Data akan tampil setelah sistem penjualan aktif.</p></div>}</section>)}
    </div>
    <section className="ad-panel ba-panel ba-transactions"><div className="ba-panel-head"><div><h3>Transaksi terbaru</h3><p>Pesanan dalam periode terpilih</p></div><ArrowUpRight size={17}/></div><div className="ad-table-scroll"><table className="ad-table"><thead><tr><th>Order ID</th><th>Tanggal</th><th>Produk</th><th>Nominal</th><th>Status</th></tr></thead><tbody>{show&&recent.map(o=><tr key={o.id}><td><code>{o.id}</code></td><td>{dateLabel(o.day)}</td><td>{products[o.product].name}</td><td>{money(o.amount)}</td><td><span className="ad-badge ad-badge--blue">Simulasi</span></td></tr>)}</tbody></table></div>{!show&&<div className="ba-empty"><Receipt size={24}/><strong>Belum ada data transaksi</strong><p>Transaksi asli akan muncul setelah checkout terintegrasi.</p></div>}</section>
  </section>;
}
