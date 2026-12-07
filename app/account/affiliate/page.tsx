import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, BadgeCheck, CircleDollarSign, Clock, Link2, ShieldCheck, Waypoints } from "lucide-react";
import { getAccount } from "../../../lib/account/data";
import { readApplication } from "../../../lib/affiliate/data";
import { Heading,SubmitButton } from "../_components/ui";
import { applyAffiliate } from "./actions";
import "./join.css";

export const metadata={title:"Program affiliate"};
export default async function Join({searchParams}:{searchParams:Promise<{status?:string}>}){
 const [{profile,user},{application,available},params]=await Promise.all([getAccount(),readApplication(),searchParams]);
 if(profile.role!=="customer")redirect("/affiliate");
 const messages:Record<string,string>={invalid:"Pastikan email terverifikasi, rencana promosi lengkap, dan persetujuan dicentang.",failed:"Pengajuan belum berhasil. Periksa koneksi atau status pengajuan.",submitted:"Pengajuan berhasil dikirim."};
 return <div className="cu-page"><Heading eyebrow="DROPLY PARTNERS" title="Tumbuh bersama Droply." description="Ajukan diri sebagai partner untuk merekomendasikan produk digital yang relevan."/>
 <section className="cu-panel aj-hero"><div><span className="cu-eyebrow">PARTNER PROGRAM</span><h2>Bagikan karya.<br/>Bangun peluang.</h2><p>Komisi ditentukan per produk dan hanya berlaku atas transaksi yang memenuhi syarat setelah sistem pembayaran aktif.</p></div><div className="aj-art" aria-hidden="true"><Waypoints size={68} strokeWidth={1.1}/><i/><i/></div></section>
 <div className="aj-steps">{[{icon:BadgeCheck,title:"Ajukan pendaftaran",text:"Ceritakan cara kamu mempromosikan produk."},{icon:Link2,title:"Dapatkan identitas partner",text:"Admin meninjau dan menyetujui pengajuan."},{icon:CircleDollarSign,title:"Komisi penjualan",text:"Tracking dan pencairan belum aktif."}].map(({icon:Icon,title,text})=><div key={title} className="cu-panel"><Icon size={21}/><h3>{title}</h3><p>{text}</p></div>)}</div>
 {params.status&&Object.hasOwn(messages,params.status)&&<p className={"cu-feedback"+(params.status==="submitted"?"":" is-error")} role="status">{messages[params.status]}</p>}
 {!available?<section className="cu-panel aj-form"><h2>Pengajuan belum tersedia</h2><p>Periksa migration program affiliate.</p></section>:application?.status==="pending"?<section className="cu-panel aj-form"><Clock size={26}/><h2>Pengajuan sedang ditinjau</h2><p>Admin akan meninjau rencana promosi. Kamu bisa kembali ke halaman ini untuk mengecek status.</p><Link className="cu-text-link" href="/account">Kembali ke akun <ArrowRight size={15}/></Link></section>:application?.status==="approved"?<section className="cu-panel aj-form"><h2>Pengajuan disetujui</h2><p>Role akun perlu diperiksa oleh admin sebelum workspace dapat digunakan.</p></section>:<section className="cu-panel aj-form"><h2>{application?.status==="rejected"?"Ajukan kembali":"Daftar sebagai affiliate"}</h2>{application?.status==="rejected"&&<p>Pengajuan sebelumnya ditolak. Kamu dapat mengirim rencana promosi yang diperbarui.</p>}<form action={applyAffiliate} className="cu-form"><label><span>Rencana promosi</span><textarea name="promotion_plan" rows={5} minLength={10} maxLength={1000} required defaultValue={application?.promotion_plan??""} placeholder="Contoh: Saya akan membuat review produk melalui konten edukasi..."/><small>10–1.000 karakter. Jangan sertakan kata sandi atau informasi sensitif.</small></label><label className="aj-check"><input type="checkbox" name="agreement" value="yes" required/><span>Saya memahami bahwa komisi, tracking dan penarikan dana belum tersedia; tidak ada jaminan penghasilan.</span></label><div className="cu-form-footer"><SubmitButton label="Kirim pengajuan">Kirim pengajuan <ArrowRight size={16}/></SubmitButton></div></form>{!user.email_confirmed_at&&<p role="alert">Verifikasi email diperlukan sebelum mendaftar.</p>}</section>}
 <p className="aj-note"><ShieldCheck size={15}/>Tidak ada pembayaran untuk mengajukan diri menjadi affiliate.</p></div>;
}
