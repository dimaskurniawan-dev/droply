"use client";
import { useState } from "react";
import Link from "next/link";
import { Search,Plus,ArrowUpRight,X } from "lucide-react";
import { faqs } from "../../../lib/site/support";
const categories=["Semua","Akun","Pesanan","Unduhan","Affiliate","Privasi"];
export function FAQ(){
 const [query,setQuery]=useState("");const [category,setCategory]=useState("Semua");
 const term=query.trim().toLocaleLowerCase("id-ID");
 const rows=faqs.filter(f=>(category==="Semua"||f.category===category)&&(!term||(f.q+" "+f.a+" "+f.category).toLocaleLowerCase("id-ID").includes(term)));
 return <section className="info-faq"><div className="info-search"><Search size={21}/><input aria-label="Cari pertanyaan" placeholder="Cari jawaban, misalnya komisi..." value={query} onChange={e=>setQuery(e.target.value)} />{query&&<button type="button" aria-label="Hapus pencarian" onClick={()=>setQuery("")}><X size={18}/></button>}</div><div className="info-tabs" aria-label="Kategori bantuan">{categories.map(c=><button type="button" key={c} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div><p className="info-results" role="status">{rows.length} pertanyaan</p><div className="info-faq-list">{rows.map(f=><details key={f.q}><summary>{f.q}<Plus size={18}/></summary><div><p>{f.a}</p><Link href={f.href}>{f.link} <ArrowUpRight size={14}/></Link></div></details>)}</div>{!rows.length&&<p className="info-notice">Tidak ada hasil. Coba kata kunci lain atau pilih semua kategori.</p>}</section>;
}
