"use client";
import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { FlaskConical } from "lucide-react";
import { confirmSimulation } from "./simulation-actions";
function Submit(){const {pending}=useFormStatus();return <button className="ad-button ad-button-primary" type="submit" disabled={pending}>{pending?"Memproses...":"Konfirmasi uji"}</button>}
export function SimulatePayment({id}:{id:string}){
 const dialog=useRef<HTMLDialogElement>(null);
 return <><button className="ad-button" type="button" onClick={()=>dialog.current?.showModal()}><FlaskConical size={14}/> Simulasi bayar</button><dialog className="ad-modal" ref={dialog} aria-label="Konfirmasi pembayaran simulasi"><form action={confirmSimulation}><div className="ad-modal-heading"><h2>Konfirmasi pembayaran uji?</h2></div><p>Ini bukan pembayaran asli. Hanya komisi dan koleksi pengujian yang akan dibuat. Pesanan tidak dapat dibatalkan setelah konfirmasi uji.</p><input type="hidden" name="id" value={id}/><div className="ad-modal-foot"><button className="ad-button" type="button" onClick={()=>dialog.current?.close()}>Batal</button><Submit/></div></form></dialog></>;
}
