"use client";

import { ArrowRight, ArrowUpRight, LayoutGrid, RotateCcw, Search, X } from "lucide-react";
import { useRef, useState } from "react";
import { categories, priceLabel, products, type Category, type Product } from "../catalog-data";
import { Poster } from "./poster";
import { SectionLabel } from "./ui";

export function Catalog() {
  const [category, setCategory] = useState<Category | null>(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Product | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const term = query.trim().toLocaleLowerCase("id");
  const filtered = products.filter(product =>
    (!category || product.category === category) &&
    (product.name + " " + product.description).toLocaleLowerCase("id").includes(term)
  );

  function reset() {
    setCategory(null);
    setQuery("");
  }

  return <>
    <section id="kategori" className="category-section" aria-labelledby="category-heading">
      <div className="category-heading"><h2 id="category-heading">Jelajahi kategori</h2>
        <a className="text-link" href="#produk" onClick={reset}>Semua produk <ArrowRight size={15} aria-hidden="true" /></a>
      </div>
      <div className="category-grid">{categories.map(({ name, icon: Icon, description }) =>
        <a className="category-tile" href="#produk" key={name} onClick={() => { setCategory(name); setQuery(""); }}>
          <span className="tile-icon"><Icon size={22} strokeWidth={1.6} aria-hidden="true" /></span>
          <span><strong>{name}</strong><small>{description}</small></span>
          <ArrowUpRight size={16} className="tile-arrow" aria-hidden="true" />
        </a>
      )}</div>
    </section>

    <section id="produk" className="catalog" aria-labelledby="product-heading" data-reveal>
      <div className="catalog-head">
        <div><SectionLabel>Koleksi Droply</SectionLabel><h2 id="product-heading">Produk unggulan</h2>
          <p>Produk dan harga di koleksi ini adalah data contoh.</p>
        </div>
        <label className="search-field"><Search size={17} aria-hidden="true" /><input type="search" value={query}
          onChange={event => setQuery(event.target.value)} placeholder="Cari produk" aria-label="Cari produk" /></label>
      </div>
      <div className="filter-bar" role="group" aria-label="Filter produk berdasarkan kategori">
        <button type="button" aria-pressed={!category} onClick={() => setCategory(null)}><LayoutGrid size={13} aria-hidden="true" />Semua</button>
        {categories.map(({ name }) => <button type="button" key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>)}
      </div>
      <span className="sr-only" role="status">{filtered.length} produk ditampilkan</span>
      <div className="product-grid">{filtered.map(product => <article className="product-card" key={product.cover} data-spotlight>
        <div className={`product-art product-art--${product.cover}`}><Poster cover={product.cover} /></div>
        <div className="product-copy">
          <span className="product-type">{product.category}</span>
          <h3>{product.name}</h3><p>{product.description}</p>
          <div className="product-bottom"><strong>{priceLabel(product.price)}</strong>
            <button type="button" className="detail-link" aria-label={`Lihat detail ${product.name}`}
              onClick={() => { setSelected(product); dialog.current?.showModal(); }}>Detail <ArrowUpRight size={14} aria-hidden="true" /></button>
          </div>
        </div>
      </article>)}</div>
      {filtered.length === 0 && <div className="empty"><Search aria-hidden="true" /><h3>Produk belum ditemukan</h3>
        <p>Coba kata kunci lain atau tampilkan semua produk.</p><button type="button" className="detail-link" onClick={reset}><RotateCcw size={14} />Reset pencarian</button>
      </div>}
    </section>
    <dialog className="dialog" ref={dialog} aria-labelledby="detail-title" onClose={() => setSelected(null)}
      onClick={event => { if (event.target === dialog.current) dialog.current?.close(); }}>
      <div className="dialog-content">
        <button type="button" className="icon-button dialog-close" aria-label="Tutup detail" onClick={() => dialog.current?.close()} autoFocus><X size={18} /></button>
        {selected && <>
          <SectionLabel>Produk contoh</SectionLabel><h2 id="detail-title">{selected.name}</h2>
          <p>{selected.description}</p><strong>{priceLabel(selected.price)}</strong>
          <p className="dialog-note">Harga contoh untuk pratinjau katalog.</p>
          <button type="button" className="action action--neutral" onClick={() => dialog.current?.close()}>Kembali ke koleksi</button>
        </>}
      </div>
    </dialog>
  </>;
}
