import Link from "next/link";
import { ArrowUpRight,MessageCircle,BookOpen } from "lucide-react";
import { FAQ } from "./faq";
export const metadata={title:"Pusat bantuan | Droply"};
export default function Help(){return <><div className="info-heading info-help-heading"><span className="section-label">DROPLY / SUPPORT</span><h1>Apa yang bisa kami bantu?</h1><p>Temukan jawaban tentang akun, pesanan, unduhan, serta program affiliate.</p></div><FAQ/><div className="info-cards info-help-cards"><Link href="/contact" className="info-card"><span className="info-icon"><MessageCircle size={23}/></span><ArrowUpRight size={17} className="info-card-arrow"/><h2>Hubungi pengelola</h2><p>Lihat kanal kontak dan informasi yang perlu disiapkan.</p></Link><Link href="/legal" className="info-card"><span className="info-icon"><BookOpen size={23}/></span><ArrowUpRight size={17} className="info-card-arrow"/><h2>Ketentuan layanan</h2><p>Pelajari kebijakan penggunaan Droply.</p></Link></div></>;}
