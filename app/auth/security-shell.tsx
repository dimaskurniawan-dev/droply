import Link from "next/link";
import { Layers,LockKeyhole,ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import "./auth.css";
export function SecurityShell({title,description,children,back="/login"}:{title:string;description:string;children:ReactNode;back?:string}){
 return <main className="auth-shell"><Link href={back} className="auth-back"><ArrowLeft size={16}/> Kembali</Link><section className="auth-panel"><div className="auth-brand"><Layers size={28}/> droply</div><h1>{title}</h1><p>{description}</p>{children}<div className="auth-foot"><LockKeyhole size={14}/> Keamanan akun Droply</div></section></main>;
}
