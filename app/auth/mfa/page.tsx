import { redirect } from "next/navigation";
import { requireBaseAccount } from "../../../lib/auth";
import { createSupabaseServer } from "../../../lib/supabase/server";
import { safeCheckoutReturn } from "../../../lib/orders/model";
import { SecurityShell } from "../security-shell";
import { CodeForm,Enrollment } from "./enrollment";
import { logout } from "../actions";
export const dynamic="force-dynamic";
export const metadata={title:"Verifikasi dua langkah | Droply",robots:{index:false,follow:false}};
export default async function MfaPage({searchParams}:{searchParams:Promise<{status?:string;next?:string}>}){
 const {profile}=await requireBaseAccount();const q=await searchParams;
 const next=q.next==="/reset-password"?"/reset-password":safeCheckoutReturn(q.next)||"/account";
 const db=await createSupabaseServer();
 const [{data:level,error:levelError},{data:factors,error:listError}]=await Promise.all([db.auth.mfa.getAuthenticatorAssuranceLevel(),db.auth.mfa.listFactors()]);
 const unavailable=!!levelError||!!listError||!level||!factors;
 const verified=factors?.all.filter(f=>f.factor_type==="totp"&&f.status==="verified").map(f=>({id:f.id,name:f.friendly_name||"Authenticator"}))??[];
 if(!unavailable&&level.currentLevel==="aal2"&&level.nextLevel==="aal2")redirect(next);
 if(!unavailable&&profile.role!=="admin"&&level.nextLevel!=="aal2")redirect(next);
 const setup=!unavailable&&profile.role==="admin"&&level.nextLevel!=="aal2";
 return <SecurityShell title={setup?"Lindungi akun admin.":"Verifikasi dua langkah."} description={setup?"Aktifkan authenticator sebelum mengakses workspace.":"Masukkan kode dari aplikasi authenticator."} back="/"><div>{q.status==="invalid"&&<p className="auth-notice" role="alert">Kode salah, kedaluwarsa atau setup perlu diulang.</p>}{unavailable?<p className="auth-notice" role="alert">Status keamanan belum tersedia. Muat ulang atau masuk kembali.</p>:setup?<Enrollment next={next}/>:verified.length?<CodeForm factors={verified} next={next}/>:<p className="auth-notice">Tidak ada authenticator TOTP yang dapat digunakan. Hubungi pengelola untuk pemulihan yang aman.</p>}</div><form action={logout}><button className="auth-text-button" type="submit">Keluar dari akun</button></form></SecurityShell>;
}
