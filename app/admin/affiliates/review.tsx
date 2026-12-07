"use client";
import { useState,useRef } from "react";
import { useFormStatus } from "react-dom";
import { Check, X, LoaderCircle } from "lucide-react";
import { reviewAffiliate } from "./actions";
function Confirm({approve}:{approve:boolean}){const {pending}=useFormStatus();return <button type="submit" className="ad-button ad-button-primary" disabled={pending}>{pending?<LoaderCircle size={15}/>:approve?<Check size={15}/>:<X size={15}/>} {pending?"Memproses…":approve?"Setujui pengajuan":"Tolak pengajuan"}</button>;}
export function Review({id,name}:{id:string;name:string}){
 const ref=useRef<HTMLDialogElement>(null);
 const [decision,setDecision]=useState<"approve"|"reject">("approve");
 return <><div style={{display:"flex",gap:6,flexWrap:"wrap"}}><button className="ad-button" type="button" onClick={()=>{setDecision("approve");ref.current?.showModal();}}>Setujui</button><button className="ad-button" type="button" onClick={()=>{setDecision("reject");ref.current?.showModal();}}>Tolak</button></div><dialog ref={ref} className="ad-modal" aria-label="Konfirmasi pengajuan"><form action={reviewAffiliate}><div className="ad-modal-heading"><h2>{decision==="approve"?"Setujui affiliate?":"Tolak pengajuan?"}</h2></div><p>{decision==="approve"?name+" akan mendapatkan role affiliate.":name+" dapat mengajukan kembali nanti."}</p><input type="hidden" name="user_id" value={id}/><input type="hidden" name="decision" value={decision}/><div className="ad-modal-foot"><button className="ad-button" type="button" onClick={()=>ref.current?.close()}>Batal</button><Confirm approve={decision==="approve"}/></div></form></dialog></>;
}
