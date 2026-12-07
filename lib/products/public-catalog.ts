import { createClient } from "@supabase/supabase-js";
import { supabaseConfig } from "../supabase/config";
import type { Category } from "./model";

export type PublicProduct = { id: string; name: string; description: string; category: Category; price: number; sale_price: number | null; thumbnail_url: string };
export async function readPublicCatalog(): Promise<PublicProduct[] | null> {
  const config = supabaseConfig();
  if (!config) return null;
  const db = createClient(config.url, config.key, { auth: { persistSession:false, autoRefreshToken:false, detectSessionInUrl:false }, global:{fetch:(input,init)=>fetch(input,{...init,cache:"no-store"})} });
  const { data,error } = await db.rpc("published_catalog");
  if (error || !data) return null;
  return (data as (Omit<PublicProduct,"thumbnail_url"> & { thumbnail_path:string })[]).map(({thumbnail_path,...p})=>({...p,thumbnail_url:db.storage.from("product-images").getPublicUrl(thumbnail_path).data.publicUrl}));
}
