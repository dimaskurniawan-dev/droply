"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect,useRef,type ReactNode } from "react";
import { ArrowUpRight, ChevronRight, Download, Heart, Layers2, LayoutGrid, Library, LogOut, Menu, Receipt, ShieldCheck, Store, UserRound, Waypoints, X } from "lucide-react";
import type { Role } from "../../../lib/auth";
import { logout } from "../../auth/actions";
import { SubmitButton } from "./ui";

const nav=[
 {href:"/account",label:"Ringkasan",icon:LayoutGrid},
 {href:"/account/library",label:"Koleksi saya",icon:Library},
 {href:"/account/downloads",label:"Unduhan",icon:Download},
 {href:"/account/transactions",label:"Transaksi",icon:Receipt},
 {href:"/account/wishlist",label:"Wishlist",icon:Heart},
 {href:"/account/profile",label:"Profil",icon:UserRound},
 {href:"/account/security",label:"Keamanan",icon:ShieldCheck},
];
const roleLabels:Record<Role,string>={customer:"Customer",affiliate:"Affiliate",admin:"Administrator"};
export function CustomerShell({name,email,role,children}:{name:string;email:string;role:Role;children:ReactNode}){
 const path=usePathname();
 const current=path==="/account/affiliate"?{label:"Program affiliate"}:nav.find(n=>n.href===path)??nav[0];
 const drawer=useRef<HTMLDialogElement>(null),toggle=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  const desktop=matchMedia("(min-width: 901px)");
  const close=()=>{if(desktop.matches)drawer.current?.close();};
  desktop.addEventListener("change",close);
  return ()=>desktop.removeEventListener("change",close);
 },[]);
 function links(mobile=false){
  return <><div className="cu-nav-head"><Link href="/account" className="cu-brand" onClick={()=>mobile&&drawer.current?.close()}><Layers2 size={28} strokeWidth={2.7}/><span>droply</span></Link>{mobile&&<button type="button" className="cu-icon" aria-label="Tutup menu" onClick={()=>drawer.current?.close()}><X size={20}/></button>}</div>
  <div className="cu-side-body"><span className="cu-nav-label">Koleksi pribadi</span><nav aria-label="Navigasi akun" className="cu-nav">{nav.slice(0,5).map(({href,label,icon:Icon})=><Link key={href} href={href} aria-current={path===href?"page":undefined} onClick={()=>mobile&&drawer.current?.close()}><Icon size={18}/><span>{label}</span>{path===href&&<i/>}</Link>)}</nav>
  <span className="cu-nav-label cu-nav-spaced">Preferensi</span><nav aria-label="Pengaturan akun" className="cu-nav">{nav.slice(5).map(({href,label,icon:Icon})=><Link key={href} href={href} aria-current={path===href?"page":undefined} onClick={()=>mobile&&drawer.current?.close()}><Icon size={18}/><span>{label}</span>{path===href&&<i/>}</Link>)}</nav>
  <Link className="cu-workspace" href={role==="customer"?"/account/affiliate":"/affiliate"} onClick={()=>mobile&&drawer.current?.close()}><Waypoints size={17}/> {role==="customer"?"Program affiliate":"Affiliate studio"} <ArrowUpRight size={14}/></Link>
  {role==="admin"&&<Link className="cu-workspace" href="/admin"><ShieldCheck size={17}/> Workspace admin <ArrowUpRight size={14}/></Link>}</div>
  <div className="cu-side-bottom"><Link href="/#produk" className="cu-store"><Store size={17}/> Jelajahi toko <ArrowUpRight size={14}/></Link><div className="cu-person"><Link href="/account/profile" className="cu-avatar" aria-label="Profil" onClick={()=>mobile&&drawer.current?.close()}>{Array.from(name)[0]?.toLocaleUpperCase("id")}</Link><div><strong>{name}</strong><small title={email}>{roleLabels[role]}</small></div><form action={logout}><SubmitButton className="cu-icon" label="Keluar" iconOnly><LogOut size={17}/></SubmitButton></form></div></div></>;
 }
 return <div className="cu-app"><a href="#customer-content" className="skip-link">Lewati ke konten akun</a><aside className="cu-sidebar">{links()}</aside><dialog className="cu-drawer" ref={drawer} aria-label="Menu akun" onClose={()=>toggle.current?.focus()} onClick={e=>{if(e.target===drawer.current)drawer.current?.close();}}><div>{links(true)}</div></dialog>
 <div className="cu-main"><header className="cu-topbar"><div className="cu-crumb"><button ref={toggle} type="button" className="cu-icon cu-mobile-menu" aria-label="Buka menu" onClick={()=>drawer.current?.showModal()}><Menu size={21}/></button><span>Akun saya</span><ChevronRight size={14}/><strong>{current.label}</strong></div><Link href="/#produk" className="cu-top-link">Jelajahi produk <ArrowUpRight size={15}/></Link></header><main className="cu-content" id="customer-content" tabIndex={-1}>{children}</main><footer className="cu-footer"><span>Droply · Koleksi pribadi</span><Link href="/">Kembali ke storefront <ArrowUpRight size={13}/></Link></footer></div></div>;
}
