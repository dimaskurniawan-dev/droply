"use client";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowUpRight,LoaderCircle } from "lucide-react";
import { rupiah } from "../../../lib/products/model";
import { minimumTestWithdrawal,maximumTestWithdrawal } from "../../../lib/affiliate/wallet-model";
import { requestWithdrawal } from "./actions";
function Submit({valid}:{valid:boolean}){const {pending}=useFormStatus();return <button className="af-button af-primary" type="submit" disabled={!valid||pending}>{pending?<><LoaderCircle size={16}/> Mengajukan...</>:<>Ajukan pencairan uji <ArrowUpRight size={16}/></>}</button>}
export function WithdrawalForm({available,requestId}:{available:number;requestId:string}){
 const [amount,setAmount]=useState("");const max=Math.min(available,maximumTestWithdrawal);
 const n=Number(amount),valid=/^\d{1,9}$/.test(amount)&&Number.isSafeInteger(n)&&n>=minimumTestWithdrawal&&n<=max;
 return <form className="afw-form" action={requestWithdrawal}><input type="hidden" name="request_id" value={requestId}/><label htmlFor="afw-amount">Nominal pencairan uji</label><div className="afw-input"><span>Rp</span><input id="afw-amount" name="amount" inputMode="numeric" pattern="[0-9]{1,9}" maxLength={9} required value={amount} onChange={e=>setAmount(e.target.value.replace(/\D/g,"").slice(0,9))} placeholder="0"/><button className="af-button" type="button" disabled={max<minimumTestWithdrawal} onClick={()=>setAmount(String(max))}>Maks</button></div><small>Minimum {rupiah(minimumTestWithdrawal)} · maksimum {rupiah(max)} saat ini.</small><p>Saldo langsung ditahan saat pengajuan. Tidak ada rekening bank atau transfer uang.</p><Submit valid={valid}/></form>;
}
