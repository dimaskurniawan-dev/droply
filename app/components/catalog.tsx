"use client";
import { ArrowRight, ArrowUpRight, BookOpen, Code, LayoutGrid, LayoutTemplate, Package, PenTool, RotateCcw, Search, Wrench, X } from "lucide-react";
import { useRef,useState } from "react";
import { categories as names,rupiah,type Category } from "../../lib/products/model";
import type { PublicProduct } from "../../lib/products/public-catalog";
import { SectionLabel } from "./ui";
import "./public-catalog.css";
const icons=[LayoutTemplate,BookOpen,PenTool,Code,Wrench,Package];
const descriptions=["Kerangka siap pakai.","Panduan untuk ide baru.","Elemen visual untuk karyamu.","Kode untuk proyekmu.","Perangkat bantu digital.","Koleksi digital lainnya."];
function Price({product}:{product:PublicProduct}){return <span className="pc-price"><strong>{rupiah(product.sale_price??product.price)}</strong>{product.sale_price!==null&&<del>{rupiah(product.price)}</del>}</span>}
export function Catalog({products}:{products:PublicProduct[]|null}){
 const [category,setCategory]=useState<Category|null>(null),[query,setQuery]=useState(""),[selected,setSelected]=useState<PublicProduct|null>(null);
 const dialog=useRef<HTMLDialogElement>(null);
 const term=query.trim().toLocaleLowerCase("id");
 const filtered=(products??[]).filter(p=>(!category||p.category===category)&&(p.name+" "+p.description).toLocaleLowerCase("id").includes(term));
 const reset=()=>{setCategory(null);setQuery("");};
 return <>
 <section id="kategori" className="category-section" aria-labelledby="category-heading"><div className="category-heading"><h2 id="category-heading">Jelajahi kategori</h2><a className="text-link" href="#produk" onClick={reset}>Semua produk <ArrowRight size={15}/></a></div>
 <div className="category-grid">{names.map((name,i)=>{const Icon=icons[i];return <a className="category-tile" href="#produk" key={name} onClick={()=>{setCategory(name);setQuery("");}}><span className="tile-icon"><Icon size={22} strokeWidth={1.6}/></span><span><strong>{name}</strong><small>{descriptions[i]}</small></span><ArrowUpRight size={16} className="tile-arrow"/></a>})}</div></section>
 <section id="produk" className="catalog" aria-labelledby="product-heading" data-reveal><div className="catalog-head"><div><SectionLabel>Koleksi Droply</SectionLabel><h2 id="product-heading">Produk unggulan</h2><p>Temukan koleksi digital yang sudah diterbitkan.</p></div><label className="search-field"><Search size={17}/><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari produk" aria-label="Cari produk"/></label></div>
 <div className="filter-bar" role="group" aria-label="Kategori"><button type="button" aria-pressed={!category} onClick={()=>setCategory(null)}><LayoutGrid size={13}/>Semua</button>{names.map(name=><button type="button" key={name} aria-pressed={category===name} onClick={()=>setCategory(name)}>{name}</button>)}</div>
 <span className="sr-only" role="status">{filtered.length} produk ditampilkan</span>
 <div className="product-grid">{filtered.map(product=><article className="product-card" id={"product-"+product.id} key={product.id} data-spotlight><div className="pc-cover"><img src={product.thumbnail_url} alt={"Cover "+product.name} loading="lazy"/></div><div className="product-copy"><span className="product-type">{product.category}</span><h3>{product.name}</h3><p className="pc-description">{product.description}</p><div className="product-bottom"><Price product={product}/><button type="button" className="detail-link" aria-label={"Lihat detail "+product.name} onClick={()=>{setSelected(product);dialog.current?.showModal();}}>Detail <ArrowUpRight size={14}/></button></div></div></article>)}</div>
 {!filtered.length&&<div className="empty"><Package/><h3>{products===null?"Katalog sementara tidak tersedia":products.length===0?"Koleksi segera hadir":"Produk belum ditemukan"}</h3><p>{products===null?"Coba muat ulang beberapa saat lagi.":products.length===0?"Produk yang diterbitkan akan muncul di sini.":"Coba kata kunci lain atau tampilkan semua produk."}</p>{(query||category)&&<button type="button" className="detail-link" onClick={reset}><RotateCcw size={14}/>Reset pencarian</button>}</div>}
 </section>
 <dialog className="dialog" ref={dialog} aria-labelledby="detail-title" onClose={()=>setSelected(null)} onClick={e=>{if(e.target===dialog.current)dialog.current?.close();}}><div className="dialog-content"><button type="button" className="icon-button dialog-close" aria-label="Tutup detail" onClick={()=>dialog.current?.close()} autoFocus><X size={18}/></button>{selected&&<><SectionLabel>{selected.category}</SectionLabel><h2 id="detail-title">{selected.name}</h2><img className="pc-detail-cover" src={selected.thumbnail_url} alt={"Cover "+selected.name}/><p className="pc-full-description">{selected.description}</p><Price product={selected}/><p className="dialog-note">Checkout dalam mode pengujian. Tidak ada pembayaran sungguhan.</p><a className="action action--primary" href={"/checkout/"+selected.id}>Lanjut checkout <ArrowRight size={16}/></a><button type="button" className="action action--neutral" onClick={()=>dialog.current?.close()}>Kembali ke koleksi</button></>}</div></dialog>
 </>;
}
