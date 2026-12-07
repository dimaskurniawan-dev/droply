import { Mail, ShieldCheck, UserRound } from "lucide-react";
import { getAccount } from "../../../lib/account/data";
import { updateProfile } from "../actions";
import { Feedback,Heading,SubmitButton } from "../_components/ui";
export const metadata={title:"Profil"};
export default async function Profile({searchParams}:{searchParams:Promise<{status?:string}>}){
 const [{user,profile},params]=await Promise.all([getAccount(),searchParams]);
 return <div className="cu-page"><Heading eyebrow="PREFERENSI" title="Profil saya" description="Personalisasi ruang Droply dan identitas akunmu."/><Feedback status={params.status}/><section className="cu-panel cu-profile"><div className="cu-profile-head"><div className="cu-avatar cu-avatar-large">{Array.from(profile.display_name||"D")[0]?.toLocaleUpperCase("id")}</div><div><h2>{profile.display_name||"Kreator"}</h2><p>{user.email}</p></div></div><form action={updateProfile} className="cu-form"><label><span><UserRound size={15}/> Nama tampilan</span><input name="display_name" autoComplete="name" required maxLength={80} defaultValue={profile.display_name} placeholder="Nama kamu"/></label><label><span><Mail size={15}/> Email akun</span><input type="email" value={user.email??""} readOnly/><small>Perubahan email belum tersedia.</small></label><div className="cu-profile-role"><ShieldCheck size={18}/><div><strong>Role akun</strong><small>Role dikelola oleh administrator.</small></div><span className="cu-role">{profile.role}</span></div><div className="cu-form-footer"><SubmitButton label="Simpan perubahan">Simpan perubahan</SubmitButton></div></form></section></div>;
}
