"use client";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { ArrowRight, Download, Heart, Library, LoaderCircle, Receipt } from "lucide-react";
import type { ReactNode } from "react";
import { changeWishlist } from "../actions";
import { rupiah } from "../../../lib/products/model";
import type { PublicProduct } from "../../../lib/products/public-catalog";

export function SubmitButton({children,label,className="cu-button cu-primary",iconOnly=false}:{children:ReactNode;label:string;className?:string;iconOnly?:boolean}){
 const {pending}=useFormStatus();
 return <button type="submit" disabled={pending} aria-label={label} title={iconOnly?label:undefined} className={className}>{pending?<><LoaderCircle className="cu-spinner" size={16}/>{!iconOnly&&"Memproses..."}</>:children}</button>;
}
export function Heading({eyebrow,title,description,action}:{eyebrow:string;title:string;description:string;action?:ReactNode}){
 return <header className="cu-heading"><div><span className="cu-eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>{action}</header>;
}
const emptyIcons={library:Library,downloads:Download,transactions:Receipt,wishlist:Heart};
export function Empty({icon,title,description,link=false}:{icon:keyof typeof emptyIcons;title:string;description:string;link?:boolean}){
 const Icon=emptyIcons[icon];
 return <div className="cu-empty"><div className="cu-empty-art" aria-hidden="true"><div className="cu-empty-orbit"/><div className="cu-empty-icon"><Icon size={31} strokeWidth={1.5}/></div></div><h2>{title}</h2><p>{description}</p>{link&&<Link href="/#produk" className="cu-button cu-primary">Jelajahi koleksi <ArrowRight size={16}/></Link>}</div>;
}
export function WishlistButton({id,saved,back="wishlist"}:{id:string;saved:boolean;back?:"wishlist"|"overview"}){
 return <form action={changeWishlist}><input type="hidden" name="product_id" value={id}/><input type="hidden" name="intent" value={saved?"remove":"add"}/><input type="hidden" name="return_to" value={back}/><SubmitButton className={"cu-icon cu-heart"+(saved?" is-saved":"")} label={saved?"Hapus dari wishlist":"Simpan ke wishlist"} iconOnly><Heart size={18} fill={saved?"currentColor":"none"}/></SubmitButton></form>;
}
export function ProductCard({product,saved,back}:{product:PublicProduct;saved:boolean;back:"wishlist"|"overview"}){
 return <article className="cu-product"><div className="cu-product-image"><img src={product.thumbnail_url} alt={"Cover "+product.name} loading="lazy"/><WishlistButton id={product.id} saved={saved} back={back}/></div><div className="cu-product-body"><span>{product.category}</span><h3>{product.name}</h3><div><strong>{rupiah(product.sale_price??product.price)}</strong>{product.sale_price!==null&&<del>{rupiah(product.price)}</del>}</div><Link href={"/checkout/"+product.id} className="cu-text-link">Lihat checkout <ArrowRight size={13}/></Link></div></article>;
}
export function Feedback({status}:{status?:string}){
 const messages:Record<string,string>={"wishlist-added":"Produk disimpan ke wishlist.","wishlist-removed":"Produk dihapus dari wishlist.","wishlist-failed":"Wishlist belum berhasil diperbarui. Periksa koneksi atau migration.","logout-failed":"Belum berhasil keluar. Silakan coba lagi.",saved:"Profil berhasil diperbarui.",invalid:"Nama harus berisi 1–80 karakter.",failed:"Profil gagal diperbarui. Coba lagi."};
 if(!status||!Object.hasOwn(messages,status))return null;
 const error=["wishlist-failed","logout-failed","invalid","failed"].includes(status);
 return <p className={"cu-feedback"+(error?" is-error":"")} role={error?"alert":"status"}>{messages[status]}</p>;
}
