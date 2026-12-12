import type { ReactNode } from "react";
import Link from "next/link";
import { Layers2,ArrowUpRight } from "lucide-react";
import { SiteFooter } from "../components/site-footer";
import "./information.css";
export const metadata={robots:{index:false,follow:true}};
export default function InformationLayout({children}:{children:ReactNode}){
 return <div className="info-app"><a href="#info-content" className="skip-link">Lewati ke konten</a><header className="info-top"><div className="shell info-top-inner"><Link className="brand" href="/"><Layers2 strokeWidth={2.8} aria-hidden="true"/>droply</Link><nav aria-label="Informasi Droply"><Link href="/about">Tentang</Link><Link href="/help">Bantuan</Link><Link href="/legal">Legal</Link></nav><Link href="/#produk" className="info-store">Koleksi <ArrowUpRight size={15}/></Link></div></header><main id="info-content" className="shell info-main">{children}</main><SiteFooter/></div>;
}
