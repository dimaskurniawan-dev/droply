import { CheckCircle2, LockKeyhole, LogOut, Mail, ShieldCheck } from "lucide-react";
import { getAccount } from "../../../lib/account/data";
import { logout } from "../../auth/actions";
import { Heading,SubmitButton } from "../_components/ui";
export const metadata={title:"Keamanan"};
export default async function Security(){
 const {user}=await getAccount();
 return <div className="cu-page"><Heading eyebrow="PREFERENSI" title="Keamanan akun" description="Pantau status verifikasi dan akses akunmu."/><section className="cu-panel cu-security"><div className="cu-security-row"><span className="cu-strip-icon"><Mail size={22}/></span><div><h2>Verifikasi email</h2><p>{user.email}</p></div><span className="cu-role">{user.email_confirmed_at?<><CheckCircle2 size={15}/> Terverifikasi</>:"Belum diverifikasi"}</span></div><div className="cu-security-row"><span className="cu-strip-icon"><ShieldCheck size={22}/></span><div><h2>Sesi saat ini</h2><p>Kamu sedang masuk ke Droply.</p></div><form action={logout}><SubmitButton label="Keluar dari sesi" className="cu-button"><LogOut size={16}/> Keluar</SubmitButton></form></div><div className="cu-security-row"><span className="cu-strip-icon"><LockKeyhole size={22}/></span><div><h2>Kata sandi dan pemulihan</h2><p>Pengubahan kata sandi, pemulihan akun dan MFA belum tersedia pada tahap ini.</p></div><span className="cu-role">Dalam pengembangan</span></div></section></div>;
}
