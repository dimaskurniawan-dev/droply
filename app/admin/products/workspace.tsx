"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, Database, ImagePlus, ListFilter, Package, PackageOpen, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { Badge, EmptyState, PageHeading } from "../_components/ui";
import { categories, statuses, statusLabels, rupiah, type Product } from "../../../lib/products/model";
import { saveProduct, deleteDraft } from "./actions";
import "./products.css";

type Props = { result: { rows: Product[]; count: number } | null; query: string; category: string; status: string; page: number; pageSize: number };
type DialogState = { kind: "edit"; product: Product | null } | { kind: "delete"; product: Product };

export function ProductWorkspace({ result, query, category, status, page, pageSize }: Props) {
  const router = useRouter();
  const [modal, setModal] = useState<DialogState | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, startTransition] = useTransition();
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const rows = result?.rows ?? [];
  const total = result?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total/pageSize));
  const filtered = Boolean(query || category || status);
  function href(n: number) {
    const p = new URLSearchParams();
    if (query) p.set("q",query);
    if (category) p.set("category",category);
    if (status) p.set("status",status);
    if (n>1) p.set("page",String(n));
    return "/admin/products" + (p.size ? "?" + p.toString() : "");
  }
  function open(next: DialogState) {
    opener.current = document.activeElement as HTMLElement;
    setError("");
    setNotice("");
    setModal(next);
    dialog.current?.showModal();
  }
  function finish(message: string) {
    setNotice(message);
    dialog.current?.close();
    router.refresh();
  }
  function submit(form: FormData) {
    setError("");
    startTransition(async () => {
      try {
        const response = modal?.kind === "delete" ? await deleteDraft(modal.product.id, modal.product.updated_at) : await saveProduct(form);
        if (!response.ok) { setError(response.message); return; }
        finish(modal?.kind === "delete" ? "Draf berhasil dihapus." : "Produk berhasil disimpan.");
      } catch { setError("Permintaan gagal. Muat ulang halaman dan coba lagi."); }
    });
  }
  const editing = modal?.kind === "edit" ? modal.product : null;
  return <>
    <PageHeading title="Produk" description="Kelola katalog, harga, komisi, dan status produk digital."
      action={<button type="button" className="ad-button ad-button-primary" disabled={!result} onClick={()=>open({kind:"edit",product:null})}><Plus size={16}/>Tambah produk</button>}/>
    {notice && <p role="status" className="dp-notice"><CheckCircle2 size={16}/>{notice}</p>}
    {!result && <p role="alert" className="dp-notice dp-error"><AlertCircle size={16}/>Database produk belum tersedia. Jalankan migration 202612070004_product_assets.sql dan muat ulang halaman.</p>}
    <section className="ad-panel" aria-label="Katalog produk">
      <div className="ad-table-heading"><h2>Katalog produk</h2><Badge tone={result ? "green" : "neutral"}>{result ? "Terhubung ke database" : "Belum terhubung"}</Badge></div>
      <form className="ad-filters" action="/admin/products" method="get">
        <label className="ad-field"><Search/><input type="search" name="q" placeholder="Cari produk" aria-label="Cari produk" defaultValue={query} maxLength={100}/></label>
        <label className="ad-select"><ListFilter/><select name="category" aria-label="Kategori" defaultValue={category}><option value="">Semua kategori</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
        <label className="ad-select"><select name="status" aria-label="Status" defaultValue={status}><option value="">Semua status</option>{statuses.map(s=><option key={s} value={s}>{statusLabels[s]}</option>)}</select></label>
        <button className="ad-button" type="submit">Terapkan</button>{filtered&&<Link className="ad-text-link" href="/admin/products">Reset</Link>}
      </form>
      <div className="ad-table-scroll"><table className="ad-table dp-table"><thead><tr><th>Produk</th><th>Kategori</th><th>Harga</th><th>Komisi</th><th>Status</th><th>Aksi</th></tr></thead><tbody>
        {rows.map(p=><tr key={p.id}><td><div className="dp-product"><span className="ad-tile-icon"><Package size={16}/></span><div><strong>{p.name}</strong><small>{p.description || "Belum ada deskripsi"}</small></div></div></td><td>{p.category}</td><td><strong>{rupiah(p.sale_price ?? p.price)}</strong>{p.sale_price!==null&&<del className="dp-old-price">{rupiah(p.price)}</del>}</td><td>{p.commission_percent}%</td><td><Badge tone={p.status==="published"?"green":p.status==="draft"?"blue":"neutral"}>{statusLabels[p.status]}</Badge></td><td><div className="dp-actions"><Link className="ad-icon" href={"/admin/products/"+p.id+"/assets"} aria-label={"Kelola aset "+p.name} title="Kelola aset"><ImagePlus size={16}/></Link><button type="button" className="ad-icon" aria-label={"Edit "+p.name} onClick={()=>open({kind:"edit",product:p})}><Pencil size={16}/></button>{p.status==="draft"&&!p.thumbnail_path&&!p.file_path&&<button type="button" className="ad-icon dp-danger" aria-label={"Hapus draf "+p.name} onClick={()=>open({kind:"delete",product:p})}><Trash2 size={16}/></button>}</div></td></tr>)}
      </tbody></table></div>
      {result&&!rows.length&&<EmptyState icon={PackageOpen} title={filtered||page>1?"Produk tidak ditemukan":"Belum ada produk di katalog"}>{filtered||page>1?"Coba filter lain atau kembali ke halaman pertama.":"Tambahkan produk pertama dan simpan sebagai draf."}</EmptyState>}
      <div className="ad-table-foot"><span>{result ? total+" produk · "+rows.length+" ditampilkan" : "Data belum tersedia"}</span><div>{page>1&&<Link href={href(page-1)} aria-label="Halaman sebelumnya"><ChevronLeft size={15}/>Sebelumnya</Link>}<span>Halaman {page} / {totalPages}</span>{page<totalPages&&<Link href={href(page+1)} aria-label="Halaman berikutnya">Berikutnya<ChevronRight size={15}/></Link>}</div></div>
    </section>
    <p className="ad-inline-note"><Database size={16}/>Simpan sebagai draf, buka Kelola aset untuk upload cover dan file, lalu ubah status menjadi Terbit. Produk terbit muncul di storefront; checkout belum aktif.</p>
    <dialog ref={dialog} className="ad-modal dp-modal" aria-labelledby="dp-title" onCancel={e=>{if(busy)e.preventDefault();}} onClose={()=>{setModal(null);opener.current?.focus();}}>
      {modal&&<form key={modal.kind+(modal.product?.id??"new")} onSubmit={e=>{e.preventDefault();if(!busy)submit(new FormData(e.currentTarget));}}>
        <div className="ad-modal-heading"><h2 id="dp-title">{modal.kind==="delete"?"Hapus draf?":editing?"Edit produk":"Tambah produk"}</h2><button type="button" className="ad-icon" aria-label="Tutup" disabled={busy} onClick={()=>dialog.current?.close()}><X size={18}/></button></div>
        {modal.kind==="delete"?<p>Draf <strong>{modal.product.name}</strong> akan dihapus permanen dari database. Tindakan ini tidak bisa dibatalkan.</p>:<>
          <p>Isi informasi produk. Harga dalam rupiah tanpa pemisah ribuan. Publikasi memerlukan cover dan file.</p>
          {editing&&<><input type="hidden" name="id" value={editing.id}/><input type="hidden" name="updated_at" value={editing.updated_at}/></>}
          <fieldset disabled={busy} className="dp-fields">
            <label>Nama produk<input name="name" required maxLength={100} defaultValue={editing?.name??""} placeholder="Contoh: Creator Starter Kit"/></label>
            <div className="dp-form-grid"><label>Kategori<select name="category" defaultValue={editing?.category??"Template"}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label>Status<select name="status" defaultValue={editing?.status??"draft"}>{statuses.map(s=><option key={s} value={s}>{statusLabels[s]}</option>)}</select></label></div>
            <label>Deskripsi<textarea name="description" rows={4} maxLength={5000} defaultValue={editing?.description??""} placeholder="Jelaskan manfaat dan isi produk."/></label>
            <div className="dp-form-grid"><label>Harga normal (Rp)<input name="price" type="number" min={1000} max={100000000} step={1} required defaultValue={editing?.price??49000}/></label><label>Harga promo (opsional)<input name="sale_price" type="number" min={1000} max={99999999} step={1} defaultValue={editing?.sale_price??""} placeholder="Tanpa diskon"/></label></div>
            <label>Komisi affiliate (%)<input name="commission_percent" type="number" min={0} max={100} step={1} required defaultValue={editing?.commission_percent??40}/></label>
          </fieldset>
        </>}
        {error&&<p role="alert" className="dp-notice dp-error"><AlertCircle size={16}/>{error}</p>}
        <div className="ad-modal-foot"><button className="ad-button" type="button" disabled={busy} onClick={()=>dialog.current?.close()}>Batal</button><button className={"ad-button "+(modal.kind==="delete"?"dp-delete-button":"ad-button-primary")} type="submit" disabled={busy}>{busy?"Memproses…":modal.kind==="delete"?"Hapus permanen":"Simpan produk"}</button></div>
      </form>}
    </dialog>
  </>;
}
