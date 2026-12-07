"use client";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import { useRef,useState } from "react";
import { AlertCircle, CheckCircle2, FileArchive, ImagePlus, LockKeyhole, UploadCloud } from "lucide-react";
import { Badge } from "../../../_components/ui";
import { attachAsset } from "./actions";
import type { ProductStatus } from "../../../../../lib/products/model";
import "./assets.css";

type Props={product:{id:string;name:string;status:ProductStatus;thumbnail_path:string|null;file_path:string|null;updated_at:string};coverUrl:string|null};
const formats:Record<string,string>={jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",pdf:"application/pdf",zip:"application/zip"};
export function AssetManager({product,coverUrl}:Props){
  const router=useRouter();
  const version=useRef(product.updated_at);
  const coverInput=useRef<HTMLInputElement>(null);
  const fileInput=useRef<HTMLInputElement>(null);
  const [busy,setBusy]=useState<"cover"|"file"|null>(null);
  const [message,setMessage]=useState<{ok:boolean;text:string}|null>(null);
  const draft=product.status==="draft";
  async function upload(kind:"cover"|"file",file:File|undefined){
    if(!file||busy||!draft)return;
    setMessage(null);
    const ext=file.name.split(".").pop()?.toLowerCase()??"";
    const allowed=kind==="cover"?["jpg","jpeg","png","webp"]:["pdf","zip"];
    const limit=kind==="cover"?2:6;
    if(!allowed.includes(ext)||file.size===0||file.size>limit*1024*1024){setMessage({ok:false,text:"Format atau ukuran tidak sesuai. Maksimal "+limit+" MB."});return;}
    const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if(!url||!key){setMessage({ok:false,text:"Konfigurasi Supabase belum tersedia."});return;}
    setBusy(kind);
    try{
      const db=createBrowserClient(url,key);
      const path=product.id+"/"+crypto.randomUUID()+"."+(ext==="jpeg"?"jpg":ext);
      const {error}=await db.storage.from(kind==="cover"?"product-images":"product-files").upload(path,file,{contentType:formats[ext],upsert:false,cacheControl:kind==="cover"?"3600":"0"});
      if(error){setMessage({ok:false,text:"Upload gagal. Periksa koneksi, format file, dan kebijakan Storage."});return;}
      const result=await attachAsset(product.id,version.current,kind,path);
      if(!result.ok){setMessage({ok:false,text:result.message});return;}
      version.current=result.version;
      setMessage({ok:true,text:"Aset berhasil disimpan."});
      router.refresh();
    }catch{setMessage({ok:false,text:"Upload atau penyimpanan gagal. Muat ulang dan periksa status aset sebelum mengulang."});}
    finally{setBusy(null);if(coverInput.current)coverInput.current.value="";if(fileInput.current)fileInput.current.value="";}
  }
  return <><p className="ad-inline-note"><LockKeyhole size={16}/>{draft?"Cover bersifat publik. File produk bersifat privat dan belum bisa diakses pembeli.":"Ubah status menjadi Draf sebelum mengganti aset."}</p>
    {message&&<p className={"da-message "+(message.ok?"":"da-error")} role={message.ok?"status":"alert"}>{message.ok?<CheckCircle2 size={16}/>:<AlertCircle size={16}/>}{message.text}</p>}
    <div className="da-grid">
      <section className="ad-panel da-card"><div className="da-head"><ImagePlus size={20}/><h2>Cover produk</h2><Badge tone={coverUrl?"green":"neutral"}>{coverUrl?"Terpasang":"Belum ada"}</Badge></div><div className="da-cover">{coverUrl?<img src={coverUrl} alt={"Cover "+product.name}/>:<ImagePlus size={36}/>}</div><p>JPG, PNG, WebP · maksimal 2 MB. Gunakan gambar yang memang boleh dilihat publik, termasuk saat produk masih draf.</p><input ref={coverInput} type="file" accept=".jpg,.jpeg,.png,.webp" className="sr-only" tabIndex={-1} onChange={e=>void upload("cover",e.target.files?.[0])}/><button className="ad-button ad-button-primary" type="button" disabled={!draft||!!busy} onClick={()=>coverInput.current?.click()}><UploadCloud size={16}/>{busy==="cover"?"Mengunggah…":coverUrl?"Ganti cover":"Upload cover"}</button></section>
      <section className="ad-panel da-card"><div className="da-head"><FileArchive size={20}/><h2>File digital</h2><Badge tone={product.file_path?"green":"neutral"}>{product.file_path?"Terpasang":"Belum ada"}</Badge></div><div className="da-private"><LockKeyhole size={32}/><strong>{product.file_path?"File privat tersimpan":"Belum ada file"}</strong><span>PDF atau ZIP</span></div><p>Maksimal 6 MB pada tahap awal. File lain dapat dikemas sebagai ZIP. Jangan masukkan data pribadi, kredensial, atau materi tanpa hak distribusi.</p><input ref={fileInput} type="file" accept=".pdf,.zip" className="sr-only" tabIndex={-1} onChange={e=>void upload("file",e.target.files?.[0])}/><button className="ad-button ad-button-primary" type="button" disabled={!draft||!!busy} onClick={()=>fileInput.current?.click()}><UploadCloud size={16}/>{busy==="file"?"Mengunggah…":product.file_path?"Ganti file":"Upload file"}</button></section>
    </div><p className="ad-inline-note">Jika kedua aset terpasang, kembali ke Produk, edit deskripsi dan ubah status menjadi Terbit. File lama tidak otomatis dihapus; pengelolaan versi dan pembersihan storage menyusul.</p></>;
}
