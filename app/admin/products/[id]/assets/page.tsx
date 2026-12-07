import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "../../../../../lib/admin/data";
import { createSupabaseServer } from "../../../../../lib/supabase/server";
import { PageHeading } from "../../../_components/ui";
import { AssetManager } from "./asset-manager";
import type { ProductStatus } from "../../../../../lib/products/model";

export const metadata = {title:"Aset produk"};
export default async function AssetsPage({params}:{params:Promise<{id:string}>}) {
  await requireAdmin();
  const {id}=await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db=await createSupabaseServer();
  const {data,error}=await db.from("products").select("id,name,status,thumbnail_path,file_path,updated_at").eq("id",id).maybeSingle();
  if(error) return <p role="alert">Aset belum tersedia. Periksa migration dan koneksi database.</p>;
  if(!data) notFound();
  const product=data as {id:string;name:string;status:ProductStatus;thumbnail_path:string|null;file_path:string|null;updated_at:string};
  return <><PageHeading title="Aset produk" description={product.name} action={<Link className="ad-button" href="/admin/products"><ArrowLeft size={15}/>Kembali ke produk</Link>}/><AssetManager key={product.updated_at} product={product} coverUrl={product.thumbnail_path?db.storage.from("product-images").getPublicUrl(product.thumbnail_path).data.publicUrl:null}/></>;
}
