import { SessionControl } from "./session-control";
import Link from "next/link";
import { createSupabaseServer } from "../../../lib/supabase/server";
import { CheckCircle2, LockKeyhole, LogOut, Mail, ShieldCheck } from "lucide-react";
import { getAccount } from "../../../lib/account/data";
import { logout } from "../../auth/actions";
import { Heading,SubmitButton } from "../_components/ui";
export const metadata={title:"Keamanan"};
export default async function Security({searchParams}:{searchParams:Promise<{session?:string}>}){
 const {session}=await searchParams;
 const {user,profile}=await getAccount();const db=await createSupabaseServer();const {data:level}=await db.auth.mfa.getAuthenticatorAssuranceLevel();
 return <div className="cu-page"><Heading eyebrow="PREFERENSI" title="Keamanan akun" description="Pantau status verifikasi dan akses akunmu."/>{session&&<p className="cu-feedback" role="status">{session==="revoked"?"Sesi lain telah diminta berakhir. Token akses lama dapat tetap berlaku sampai kedaluwarsa.":session==="confirm"?"Konfirmasi diperlukan.":"Sesi lain belum dapat diakhiri. Coba lagi."}</p>}<section className="cu-panel cu-security"><div className="cu-security-row"><span className="cu-strip-icon"><Mail size={22}/></span><div><h2>Verifikasi email</h2><p>{user.email}</p></div><span className="cu-role">{user.email_confirmed_at?<><CheckCircle2 size={15}/> Terverifikasi</>:"Belum diverifikasi"}</span></div><div className="cu-security-row"><span className="cu-strip-icon"><ShieldCheck size={22}/></span><div><h2>Sesi saat ini</h2><p>Kamu sedang masuk ke Droply.</p></div><form action={logout}><SubmitButton label="Keluar dari sesi" className="cu-button"><LogOut size={16}/> Keluar</SubmitButton></form></div><SessionControl/><div className="cu-security-row"><span className="cu-strip-icon"><LockKeyhole size={22}/></span><div><h2>Kata sandi dan pemulihan</h2><p>Gunakan pemulihan melalui email untuk mengatur ulang kata sandi.</p></div><Link href="/forgot-password" className="cu-button">Atur ulang</Link></div><div className="cu-security-row"><span className="cu-strip-icon"><ShieldCheck size={22}/></span><div><h2>Verifikasi dua langkah</h2><p>{profile.role==="admin"?"Wajib untuk administrator. Gunakan aplikasi authenticator.":"Pendaftaran MFA mandiri belum dibuka untuk akun customer dan affiliate."}</p></div><span className="cu-role">{level?.currentLevel==="aal2"?"AAL2 aktif":"Belum aktif"}</span></div></section></div>;
}
