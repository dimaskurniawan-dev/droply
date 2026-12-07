"use client";

import { useEffect, useRef, useState } from "react";
import { Ellipsis, FlaskConical, ListFilter, Package, PackageOpen, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { Badge, EmptyState, PageHeading } from "../_components/ui";

const categories = ["Template", "E-book", "Aset desain"] as const;
type Category = (typeof categories)[number];
type Draft = { id: string; name: string; category: Category };

export function ProductWorkspace() {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [editing, setEditing] = useState<Draft | null>(null);
  const [name, setName] = useState("");
  const [kind, setKind] = useState<Category>("Template");
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const rowTrigger = useRef<HTMLButtonElement | null>(null);
  const shown = drafts.filter(row => (!category || row.category === category) && row.name.toLowerCase().includes(q.trim().toLowerCase()));

  useEffect(() => {
    if (!activeMenu) return;
    function outside(event: PointerEvent) {
      if (!(event.target as Element).closest(".ad-row-actions")) setActiveMenu(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") { setActiveMenu(null); rowTrigger.current?.focus(); }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [activeMenu]);

  function open(draft?: Draft) {
    setEditing(draft || null);
    setName(draft?.name || "");
    setKind(draft?.category || "Template");
    setActiveMenu(null);
    dialog.current?.showModal();
  }
  function save() {
    if (!name.trim()) return;
    const next = { id: editing?.id ?? crypto.randomUUID(), name: name.trim(), category: kind };
    setDrafts(prev => editing ? prev.map(d => d.id === editing.id ? next : d) : [...prev, next]);
    setQ(""); setCategory("");
    dialog.current?.close();
  }
  return <>
    <PageHeading title="Produk" description="Siapkan struktur katalog dan tinjau draf produk digital."
      action={<button className="ad-button ad-button-primary" ref={addButton} onClick={() => open()}><Plus size={16}/>Tambah produk</button>} />
    <section className="ad-panel ad-table-panel" aria-label="Katalog produk">
      <div className="ad-table-heading"><h2>Katalog produk</h2><Badge tone="blue">Pratinjau lokal</Badge></div>
      <div className="ad-filters"><label className="ad-field"><Search /><input type="search" placeholder="Cari produk" aria-label="Cari produk" value={q} onChange={e => setQ(e.target.value)} /></label>
        <label className="ad-select"><ListFilter /><select aria-label="Filter kategori produk" value={category} onChange={e => setCategory(e.target.value)}>
          <option value="">Semua kategori</option>{categories.map(c => <option key={c}>{c}</option>)}</select></label></div>
      <div className="ad-table-scroll"><table className="ad-table ad-products-table"><thead><tr>
        <th>Nama produk</th><th>Kategori</th><th>Status</th><th><span className="sr-only">Aksi produk</span></th>
      </tr></thead><tbody>{shown.map(row => <tr key={row.id}><td><span className="ad-table-user"><Package size={16}/>{row.name}</span></td><td>{row.category}</td><td><Badge>Draf lokal</Badge></td>
        <td><div className="ad-row-actions"><button className="ad-icon" aria-label={`Aksi untuk ${row.name}`} aria-expanded={activeMenu === row.id}
          onClick={e => { rowTrigger.current = e.currentTarget; setActiveMenu(activeMenu === row.id ? null : row.id); }}><Ellipsis /></button>
          {activeMenu === row.id && <div className="ad-dropdown"><button onClick={() => open(row)}><Pencil />Edit draf</button>
            <button onClick={() => { setDrafts(prev => prev.filter(d => d.id !== row.id)); setActiveMenu(null); addButton.current?.focus(); }}><Trash2 />Hapus draf</button></div>}
        </div></td></tr>)}</tbody></table></div>
      {!shown.length && <EmptyState icon={PackageOpen} title={drafts.length ? "Produk tidak ditemukan" : "Belum ada produk di katalog"}>
        {drafts.length ? "Coba kata kunci atau kategori lain." : "Gunakan Tambah produk untuk mencoba draf pertama di workspace ini."}</EmptyState>}
      <div className="ad-table-foot"><span>{shown.length} draf ditampilkan</span></div>
    </section>
    <p className="ad-inline-note"><FlaskConical size={16}/>Draf hanya tersedia selama halaman ini terbuka dan belum dipublikasikan ke storefront.</p>
    <dialog ref={dialog} className="ad-modal" aria-labelledby="draft-heading"
      onClose={() => (editing && rowTrigger.current?.isConnected ? rowTrigger.current : addButton.current)?.focus()}
      onClick={e => { if (e.target === dialog.current) dialog.current?.close(); }}>
      <form onSubmit={e => { e.preventDefault(); save(); }}>
        <div className="ad-modal-heading"><h2 id="draft-heading">{editing ? "Edit draf produk" : "Tambah produk"}</h2>
          <button type="button" aria-label="Tutup formulir" className="ad-icon" onClick={() => dialog.current?.close()}><X /></button></div>
        <p>Draf lokal akan hilang saat kamu meninggalkan halaman.</p>
        <label>Nama produk<input autoFocus required maxLength={100} value={name} onChange={e => setName(e.target.value)} placeholder="Nama produk digital" /></label>
        <label>Kategori<select value={kind} onChange={e => setKind(e.target.value as Category)}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
        <div className="ad-modal-foot"><button className="ad-button" type="button" onClick={() => dialog.current?.close()}>Batal</button>
          <button className="ad-button ad-button-primary" disabled={!name.trim()} type="submit">Simpan draf lokal</button></div>
      </form>
    </dialog>
  </>;
}
