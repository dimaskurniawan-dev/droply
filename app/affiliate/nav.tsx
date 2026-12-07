"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import { LayoutGrid,Package,Link2,Receipt,Wallet } from "lucide-react";
const items=[{href:"/affiliate",label:"Ringkasan",icon:LayoutGrid},{href:"/affiliate/products",label:"Produk",icon:Package},{href:"/affiliate/links",label:"Referral",icon:Link2},{href:"/affiliate/commissions",label:"Komisi",icon:Receipt},{href:"/affiliate/wallet",label:"Dompet",icon:Wallet}];
export function AffiliateNav(){const path=usePathname();return <nav className="af-nav" aria-label="Navigasi affiliate">{items.map(({href,label,icon:Icon})=><Link key={href} href={href} aria-current={href===path?"page":undefined}><Icon size={17}/>{label}</Link>)}</nav>;}
