"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Smartphone,ShieldCheck } from "lucide-react";
import { enrollMfa,verifyMfa,type EnrollmentState } from "./actions";
function Submit({label}:{label:string}){const {pending}=useFormStatus();return <button type="submit" className="action action--primary" disabled={pending}>{pending?"Memproses...":label}</button>}
export function CodeForm({factors,next}:{factors:{id:string;name:string}[];next:string}){
 return <form className="auth-form" action={verifyMfa}><input type="hidden" name="next" value={next}/>{factors.length===1?<input type="hidden" name="factor_id" value={factors[0].id}/>:<label>Authenticator<select name="factor_id" required>{factors.map(f=><option value={f.id} key={f.id}>{f.name}</option>)}</select></label>}<label>Kode 6 digit<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required placeholder="000000" className="auth-otp"/></label><Submit label="Verifikasi kode"/></form>;
}
export function Enrollment({next}:{next:string}){
 const [state,action,pending]=useActionState(enrollMfa,{} as EnrollmentState);
 return <div className="auth-mfa"><div className="auth-mfa-note"><Smartphone size={21}/><p>Gunakan aplikasi authenticator di perangkat pribadi. Simpan akses ke perangkat itu; Droply belum menyediakan kode pemulihan otomatis.</p></div>{state.error&&<p className="auth-notice" role="alert">{state.error}</p>}{state.id?<><div className="auth-qr">{state.qr?.startsWith("data:image/svg+xml")||state.qr?.startsWith("data:image/png")?<img src={state.qr} alt="QR setup authenticator pribadi" width={184} height={184}/>:<p>Gunakan kunci setup manual.</p>}</div><details className="auth-secret"><summary>Masukkan kunci secara manual</summary><code>{state.secret}</code><p>Jangan bagikan kunci atau screenshot QR.</p></details><CodeForm factors={[{id:state.id,name:"Droply Admin"}]} next={next}/></>:<form className="auth-form" action={action}><button type="submit" className="action action--primary" disabled={pending}><ShieldCheck size={17}/>{pending?"Menyiapkan...":"Siapkan authenticator"}</button></form>}</div>;
}
