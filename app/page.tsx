"use client";
import { useState } from "react";

const products = [
  { id: 1, name: "Creator Starter Kit", category: "Template", price: 49000, description: "Rancang dan susun konten tanpa mulai dari nol.", cover: "creator", index: "01", word: "Make.\nCreate." },
  { id: 2, name: "Digital Business Playbook", category: "E-book", price: 79000, description: "Panduan praktis membangun bisnis digital dari awal.", cover: "business", index: "02", word: "Build\nbetter." },
  { id: 3, name: "Productivity OS", category: "Template", price: 39000, description: "Atur proyek, tugas, dan target dalam satu workspace.", cover: "focus", index: "03", word: "Less noise.\nMore focus." },
  { id: 4, name: "Brand Design Essentials", category: "Aset desain", price: 99000, description: "Aset visual untuk identitas brand yang konsisten.", cover: "brand", index: "04", word: "Shape\nyour brand." },
];
const categories = ["Semua", "Template", "E-book", "Aset desain"];
const money = (amount: number) => "Rp" + amount.toLocaleString("id-ID");

function Logo() { return <span className="logo"><span className="logo-mark" aria-hidden="true"><i/><i/></span>droply<span className="logo-dot">.</span></span>; }

export default function Home() {
  const [category, setCategory] = useState("Semua");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const active = products.find(p => p.id === selected);
  const filtered = products.filter(p => (category === "Semua" || category === p.category) && (p.name + " " + p.description).toLowerCase().includes(search.toLowerCase().trim()));
  return <>
    <header className="header"><div className="shell nav">
      <a href="#" aria-label="Droply beranda"><Logo/></a>
      <nav aria-label="Navigasi utama"><a href="#produk">Produk</a><a href="#affiliate">Affiliate</a><a href="#tentang">Tentang</a></nav>
      <a className="button small" href="#produk">Jelajahi produk <span aria-hidden="true">↗</span></a>
    </div></header>
    <main className="shell">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><span className="status-dot"/> DIGITAL GOODS / INDONESIA</span>
          <h1>Ide besar.<br/>Mulai dari <em>kecil.</em></h1>
          <p>Produk digital yang dirancang untuk membantu kamu berkarya, belajar, dan membangun sesuatu yang lebih baik.</p>
          <div className="actions"><a className="button" href="#produk">Temukan produk <span aria-hidden="true">↗</span></a><a className="subtle-link" href="#affiliate">Jadi affiliate <span aria-hidden="true">→</span></a></div>
          <div className="preview-note">Pratinjau toko · Belum menerima pembayaran</div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-top"><span>DROP / 001</span><span>✳</span></div>
          <div className="orb orb-one"/><div className="orb orb-two"/><div className="orbit"/>
          <div className="art-type">Good things<br/>start here<span>.</span></div>
          <div className="art-bottom"><span>THE DIGITAL<br/>TOOLKIT</span><span>↘</span></div>
        </div>
      </section>
      <section className="benefits" aria-label="Konsep Droply"><div><b>01</b><span>Produk digital pilihan</span></div><div><b>02</b><span>Dirancang untuk berkarya</span></div><div><b>03</b><span>Ekosistem affiliate</span></div></section>
      <section id="produk" className="catalog">
        <div className="section-head"><div><span className="eyebrow">THE COLLECTION</span><h2>Temukan favoritmu.</h2><p>Katalog contoh untuk pratinjau desain Droply.</p></div><label className="search"><span aria-hidden="true">⌕</span><input aria-label="Cari produk" placeholder="Cari produk..." value={search} onChange={e => setSearch(e.target.value)}/></label></div>
        <div className="filters" aria-label="Kategori produk">{categories.map(c => <button type="button" key={c} aria-pressed={category === c} className={category === c ? "filter active" : "filter"} onClick={() => setCategory(c)}>{c}</button>)}</div>
        <div className="product-grid">{filtered.map(p => <article className="product" key={p.id}><div className={"cover " + p.cover}><div className="cover-top"><span>DROP / {p.index}</span><span>✳</span></div><div className="cover-word">{p.word}</div><div className="cover-bottom">DROPLY STUDIO <span>↗</span></div></div><div className="product-content"><span className="category">{p.category} · Contoh</span><h3>{p.name}</h3><p>{p.description}</p><div className="product-bottom"><strong>{money(p.price)}</strong><button type="button" className="detail" onClick={() => setSelected(p.id)}>Detail <span aria-hidden="true">↗</span></button></div></div></article>)}</div>
        {filtered.length === 0 && <p className="empty">Tidak ada produk yang cocok. Coba kata kunci lain.</p>}
      </section>
      <section id="affiliate" className="affiliate"><div><span className="eyebrow">GROW TOGETHER</span><h2>Bagikan yang bagus.<br/>Tumbuh bersama.</h2><p>Program affiliate sedang disiapkan. Nantinya kamu bisa membagikan produk dan mendapatkan komisi dari penjualan yang memenuhi syarat.</p></div><span className="coming">Segera hadir <span aria-hidden="true">↗</span></span></section>
    </main>
    <footer id="tentang" className="shell footer"><div><Logo/><p>Produk digital untuk langkah berikutnya.</p></div><span>Droply · Prototipe toko digital</span></footer>
    {active && <div className="modal-backdrop" onClick={() => setSelected(null)}><section className="modal" role="dialog" aria-modal="true" aria-label={active.name} onClick={e => e.stopPropagation()} onKeyDown={e => { if(e.key === "Escape") setSelected(null); }}><button autoFocus type="button" className="close" aria-label="Tutup detail" onClick={() => setSelected(null)}>×</button><span className="eyebrow">PRATINJAU PRODUK</span><h2>{active.name}</h2><p>{active.description}</p><strong>{money(active.price)}</strong><p className="preview-note">Ini produk contoh. Checkout belum tersedia.</p><button type="button" className="button" onClick={() => setSelected(null)}>Kembali ke katalog</button></section></div>}
  </>;
}
