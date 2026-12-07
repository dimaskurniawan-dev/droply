import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight,Layers2 } from "lucide-react";
import { requireAffiliateWorkspace } from "../../lib/affiliate/data";
import { AffiliateNav } from "./nav";
import "./studio.css";
export const dynamic="force-dynamic";
export const metadata={title:{default:"Affiliate Studio | Droply",template:"%s | Droply Affiliate"},robots:{index:false,follow:false}};
export default async function Layout({children}:{children:ReactNode}){
 const {profile}=await requireAffiliateWorkspace();
 return <div className="af-app"><a className="skip-link" href="#affiliate-content">Lewati ke konten</a><header className="af-top"><div className="af-wrap af-top-inner"><Link className="af-brand" href="/affiliate"><Layers2 size={28} strokeWidth={2.7}/>droply<span>PARTNERS</span></Link><Link className="af-back" href="/account">Akun saya <ArrowUpRight size={15}/></Link></div><div className="af-wrap"><AffiliateNav/></div></header><main id="affiliate-content" className="af-wrap af-main" tabIndex={-1}>{profile.role==="admin"&&<p className="af-preview">Pratinjau admin · Tidak ada saldo atau identitas affiliate pribadi untuk akun admin.</p>}{children}</main><footer className="af-wrap af-footer">Droply Partners <Link href="/#produk">Jelajahi storefront <ArrowUpRight size={14}/></Link></footer></div>;
}
