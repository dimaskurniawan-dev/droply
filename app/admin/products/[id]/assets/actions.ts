"use server";
import { revalidatePath } from "next/cache";
import { requireRole } from "../../../../../lib/auth";
import { createSupabaseServer } from "../../../../../lib/supabase/server";

export async function attachAsset(id:string, version:string, kind:"cover"|"file", path:string) {
  await requireRole(["admin"]);
  const fail=(message:string)=>({ok:false as const,message});
  if(!/^[0-9a-f-]{36}$/i.test(id)||!Number.isFinite(Date.parse(version))||!["cover","file"].includes(kind)||!path.startsWith(id+"/")) return fail("Identitas aset tidak valid.");
  const suffix=path.slice(id.length+1);
  const regex=kind==="cover"?/^[0-9a-f-]{36}\.(jpg|png|webp)$/:/^[0-9a-f-]{36}\.(pdf|zip)$/;
  if(!regex.test(suffix))return fail("Nama aset tidak valid.");
  const db=await createSupabaseServer();
  const {data,error}=await db.from("products").update(kind==="cover"?{thumbnail_path:path}:{file_path:path}).eq("id",id).eq("updated_at",version).eq("status","draft").select("id,updated_at").maybeSingle();
  if(error||!data)return fail("Aset diunggah tetapi belum terhubung. Muat ulang sebelum mencoba kembali.");
  revalidatePath("/admin/products");
  revalidatePath("/admin/products/"+id+"/assets");
  return {ok:true as const,version:data.updated_at as string};
}
