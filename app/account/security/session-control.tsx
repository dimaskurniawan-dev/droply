"use client";
import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { ShieldCheck,Monitor } from "lucide-react";
import { revokeOtherSessions } from "./session-actions";
function Submit(){const {pending}=useFormStatus();return <button className="cu-button cu-primary" disabled={pending} type="submit">{pending?"Memproses...":"Akhiri sesi lain"}</button>}
export function SessionControl(){
 const ref=useRef<HTMLDialogElement>(null);
 return <div className="cu-security-row"><span className="cu-strip-icon"><Monitor size={22}/></span><div><h2>Perangkat lain</h2><p>Akhiri sesi lain dan pertahankan sesi browser ini. Token akses lama dapat berlaku sampai kedaluwarsa.</p></div><button className="cu-button" type="button" onClick={()=>ref.current?.showModal()}>Keluar dari perangkat lain</button><dialog ref={ref} aria-labelledby="session-confirm-title" style={{maxWidth:420,width:"calc(100% - 32px)",padding:24,background:"#15191f",color:"#f0f3f7",border:"1px solid #343c49",borderRadius:14,margin:"auto"}}><form action={revokeOtherSessions} style={{display:"grid",gap:14}}><ShieldCheck size={24}/><h2 id="session-confirm-title">Akhiri sesi lain?</h2><p style={{fontSize:13,lineHeight:1.6}}>Browser ini tetap masuk. Perangkat lain harus masuk kembali ketika token aksesnya berakhir. Tindakan ini tidak mengganti kata sandi.</p><input type="hidden" name="confirm" value="yes"/><div style={{display:"flex",gap:8,justifyContent:"flex-end",flexWrap:"wrap"}}><button type="button" className="cu-button" onClick={()=>ref.current?.close()}>Batal</button><Submit/></div></form></dialog></div>;
}
