import { redirect } from "next/navigation";
import { recoveryAccount } from "../../lib/recovery";
import { SecurityShell } from "../auth/security-shell";
import { PasswordField } from "../auth/password-field";
import { resetPassword } from "./actions";
export const dynamic="force-dynamic";
export const metadata={title:"Atur kata sandi baru | Droply",robots:{index:false,follow:false}};
export default async function Reset({searchParams}:{searchParams:Promise<{status?:string}>}){
 const account=await recoveryAccount();if(!account)redirect("/forgot-password?status=expired");
 const {data:level,error}=await account.db.auth.mfa.getAuthenticatorAssuranceLevel();
 if(error||!level)return <SecurityShell title="Pemulihan belum tersedia." description="Status keamanan tidak dapat diperiksa. Minta tautan baru." back="/forgot-password"><p className="auth-notice">Tidak ada kata sandi yang diubah.</p></SecurityShell>;
 if(level.nextLevel==="aal2"&&level.currentLevel!=="aal2")redirect("/auth/mfa?next=%2Freset-password");
 const {status}=await searchParams;
 return <SecurityShell title="Atur kata sandi baru." description={"Pemulihan untuk "+account.user.email} back="/forgot-password">{status&&<p role="alert" className="auth-notice">{status==="invalid"?"Gunakan minimal 10 karakter dan pastikan konfirmasi sama.":"Kata sandi belum dapat diperbarui. Coba lagi atau minta tautan baru."}</p>}<form action={resetPassword} className="auth-form"><PasswordField signup/><label>Konfirmasi kata sandi<input name="confirm" type="password" required minLength={10} maxLength={128} autoComplete="new-password"/></label><button type="submit" className="action action--primary">Simpan kata sandi</button></form><p>Setelah berhasil, masuk kembali dengan kata sandi baru.</p></SecurityShell>;
}
