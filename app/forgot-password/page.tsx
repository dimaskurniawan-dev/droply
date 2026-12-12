import Link from "next/link";
import { SecurityShell } from "../auth/security-shell";
import { sendRecovery } from "./actions";
export const metadata={title:"Lupa kata sandi | Droply",robots:{index:false,follow:false}};
export default async function Forgot({searchParams}:{searchParams:Promise<{status?:string}>}){
 const {status}=await searchParams;
 return <SecurityShell title="Lupa kata sandi?" description="Masukkan email akun untuk meminta tautan pemulihan."><div>{status==="sent"&&<p role="status" className="auth-notice">Jika alamat terdaftar dan pengiriman tersedia, tautan akan dikirim. Periksa spam dan gunakan browser yang sama. Jika belum masuk, coba kembali setelah jeda.</p>}{status==="setup"&&<p role="alert" className="auth-notice">Pemulihan belum dikonfigurasi.</p>}{status==="invalid"&&<p role="alert" className="auth-notice">Periksa format email.</p>}{status==="expired"&&<p role="alert" className="auth-notice">Tautan tidak valid atau browser berbeda. Minta tautan baru.</p>}</div><form action={sendRecovery} className="auth-form"><label>Email<input type="email" name="email" required maxLength={254} autoComplete="email" placeholder="nama@email.com"/></label><button className="action action--primary" type="submit">Kirim tautan pemulihan</button></form><p className="auth-switch"><Link href="/login">Kembali ke halaman masuk</Link></p></SecurityShell>;
}
