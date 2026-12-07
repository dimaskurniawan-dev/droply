"use client";
import {useState} from "react";
import {Check,Copy} from "lucide-react";
export function CopyCode({code}:{code:string}){const [state,setState]=useState<"idle"|"copied"|"failed">("idle");return <div className="af-code-wrap"><div className="af-code"><code>{code}</code><button type="button" className="af-button" onClick={async()=>{try{await navigator.clipboard.writeText(code);setState("copied");}catch{setState("failed");}}}>{state==="copied"?<Check size={15}/>:<Copy size={15}/>} {state==="copied"?"Tersalin":"Salin kode"}</button></div>{state==="failed"&&<p role="status">Salin kode secara manual.</p>}</div>;}
