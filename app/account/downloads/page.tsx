import { Download,FlaskConical } from "lucide-react";
import { readTestLibrary } from "../../../lib/orders/simulation";
import { Heading,Empty } from "../_components/ui";
export const metadata={title:"Unduhan"};
export default async function Downloads(){
 const rows=await readTestLibrary();
 return <div className="cu-page"><Heading eyebrow="KOLEKSI PRIBADI / TEST" title="Unduhan" description="Uji akses unduh berdasarkan kepemilikan pesanan simulasi."/><p className="cu-feedback"><FlaskConical size={15}/> File yang diunduh hanya dokumen teks contoh. File produk asli tetap privat.</p>{rows?.length?<section className="cu-panel">{rows.map(o=><div key={o.id} className="cu-account-strip" style={{marginTop:0}}><span className="cu-strip-icon"><Download size={22}/></span><div><h3>{o.product_name}</h3><p>droply-test.txt · File contoh</p></div><a className="cu-button cu-primary" href={"/account/downloads/sample/"+o.id}>Unduh contoh</a></div>)}</section>:<section className="cu-panel"><Empty icon="downloads" title="Belum ada unduhan uji" description="Konfirmasi pesanan uji diperlukan untuk mengunduh file contoh." link/></section>}</div>;
}
