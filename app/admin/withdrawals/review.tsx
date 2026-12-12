"use client";
import { useRef } from "react";
import { useFormStatus } from "react-dom";
import { walletReview } from "./actions";
const labels={release:"Lepas saldo uji",approve:"Setujui pencairan uji",reject:"Tolak pencairan uji"} as const;
type Operation=keyof typeof labels;
function Submit({operation}:{operation:Operation}){const {pending}=useFormStatus();return <button type="submit" className="ad-button ad-button-primary" disabled={pending}>{pending?"Memproses...":labels[operation]}</button>}
export function Review({id,operation}:{id:string;operation:Operation}){
 const dialog=useRef<HTMLDialogElement>(null);
 return <><button type="button" className="ad-button" onClick={()=>dialog.current?.showModal()}>{operation==="release"?"Lepas saldo":operation==="approve"?"Setujui":"Tolak"}</button><dialog ref={dialog} className="ad-modal" aria-label={labels[operation]}><form action={walletReview}><div className="ad-modal-heading"><h2>{labels[operation]}?</h2></div><p>{operation==="release"?"Komisi akan dipindahkan ke saldo tersedia uji.":operation==="approve"?"Saldo yang sudah ditahan akan dicatat sebagai pencairan selesai dalam simulator. Tidak ada uang ditransfer.":"Saldo yang ditahan akan dikembalikan ke saldo tersedia uji."}</p><input type="hidden" name="id" value={id}/><input type="hidden" name="operation" value={operation}/><div className="ad-modal-foot"><button type="button" className="ad-button" onClick={()=>dialog.current?.close()}>Batal</button><Submit operation={operation}/></div></form></dialog></>;
}
