import { notFound } from "next/navigation";
import { Download, Library, Receipt } from "lucide-react";
import { getAccount } from "../../../lib/account/data";
import { Empty,Heading } from "../_components/ui";

const sections={
 library:{title:"Koleksi saya",description:"Satu tempat untuk seluruh produk digital yang kamu miliki.",icon:Library,empty:"Koleksimu menunggu",note:"Produk yang berhasil dibeli akan muncul di sini setelah sistem pembelian terhubung."},
 downloads:{title:"Unduhan",description:"Akses file digital yang menjadi hakmu.",icon:Download,empty:"Unduhan belum tersedia",note:"Akses file akan diaktifkan setelah validasi pembayaran dan kepemilikan tersedia."},
 transactions:{title:"Riwayat transaksi",description:"Pantau pesanan dan status pembayaran.",icon:Receipt,empty:"Transaksi belum terhubung",note:"Checkout masih dalam pengembangan. Riwayat transaksi asli akan ditampilkan di sini."}
} as const;
export default async function AccountSection({params}:{params:Promise<{section:string}>}){
 await getAccount();
 const {section}=await params;
 if(!Object.hasOwn(sections,section))notFound();
 const item=sections[section as keyof typeof sections];
 return <div className="cu-page"><Heading eyebrow="KOLEKSI PRIBADI" title={item.title} description={item.description}/><section className="cu-panel"><Empty icon={item.icon} title={item.empty} description={item.note} link/></section></div>;
}
