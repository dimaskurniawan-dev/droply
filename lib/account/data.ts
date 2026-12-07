import { cache } from "react";
import { requireAccount } from "../auth";
import { createSupabaseServer } from "../supabase/server";
import { supabaseConfig } from "../supabase/config";

export const getAccount = cache(requireAccount);

export async function currentAccountUser() {
  if (!supabaseConfig()) return null;
  try {
    const db = await createSupabaseServer();
    const { data, error } = await db.auth.getUser();
    return error ? null : data.user;
  } catch { return null; }
}

export async function readWishlist() {
  const { user } = await getAccount();
  const db = await createSupabaseServer();
  const { data, error } = await db.from("wishlist_items").select("product_id,created_at").eq("user_id",user.id).order("created_at",{ascending:false}).limit(100);
  if (error || !data) return null;
  return data as { product_id:string; created_at:string }[];
}
