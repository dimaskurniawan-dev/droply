"use client";
import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { FlaskConical } from "lucide-react";
import { confirmSimulation } from "./simulation-actions";
function Submit(){const {pending}=useFormStatus();return <button className="ad-button ad-button-primary" type="submit" disabled={pending}>{pending?"Memproses...":"Konfirmasi uji"}</button>}
export function SimulatePayment({id,qris}:{id:string;qris:boolean}){
 const dialog=useRef<HTMLDialogElement>(null);
 return <><button className="ad-button" type="button" onClick={()=>dialog.current?.showModal()}><FlaskConical size={14}/> Simulasi bayar</button><dialog className="ad-modal" ref={dialog} aria-label="Konfirmasi pembayaran simulasi"><form action={confirmSimulation}><div className="ad-modal-heading"><h2>Konfirmasi pembayaran uji?</h2></div><p>{qris?"Ini hanya memicu pembayaran QRIS uji. Buka halaman detail pembeli terlebih dahulu agar invoice dibuat. Status akan diproses otomatis saat pembeli mengecek.":"Ini bukan pembayaran asli. Hanya komisi dan koleksi pengujian yang akan dibuat."}</p><input type="hidden" name="id" value={id}/><input type="hidden" name="qris" value={qris?"yes":"no"}/><div className="ad-modal-foot"><button className="ad-button" type="button" onClick={()=>dialog.current?.close()}>Batal</button><Submit/></div></form></dialog></>;
}
