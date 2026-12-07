import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getAccount } from "../../lib/account/data";
import { CustomerShell } from "./_components/shell";
import "./customer.css";

export const metadata: Metadata = {title:{default:"Akun saya | Droply",template:"%s | Droply"},robots:{index:false,follow:false}};
export const dynamic="force-dynamic";
export default async function AccountLayout({children}:{children:ReactNode}){
 const {profile,user}=await getAccount();
 return <CustomerShell name={profile.display_name||"Kreator"} email={user.email??""} role={profile.role}>{children}</CustomerShell>;
}
