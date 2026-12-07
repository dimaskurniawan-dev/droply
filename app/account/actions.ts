"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAccount } from "../../lib/auth";
import { createSupabaseServer } from "../../lib/supabase/server";

export async function updateProfile(form:FormData) {
  const { user } = await requireAccount();
  const raw=form.get("display_name");
  const name=typeof raw==="string"?raw.trim():"";
  if(!name||name.length>80) redirect("/account/profile?status=invalid");
  const db=await createSupabaseServer();
  const {data,error}=await db.from("profiles").update({display_name:name}).eq("id",user.id).select("id").maybeSingle();
  if(error||!data)redirect("/account/profile?status=failed");
  revalidatePath("/account","layout");
  redirect("/account/profile?status=saved");
}

export async function changeWishlist(form:FormData) {
  const {user}=await requireAccount();
  const id=form.get("product_id"), intent=form.get("intent");
  const back=form.get("return_to")==="overview"?"/account":"/account/wishlist";
  if(typeof id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)||!["add","remove"].includes(String(intent)))redirect(back+"?status=wishlist-failed");
  const db=await createSupabaseServer();
  const result=intent==="add"
    ? await db.from("wishlist_items").insert({user_id:user.id,product_id:id})
    : await db.from("wishlist_items").delete().eq("user_id",user.id).eq("product_id",id);
  if(result.error && !(intent==="add"&&result.error.code==="23505"))redirect(back+"?status=wishlist-failed");
  revalidatePath("/account","layout");
  redirect(back+"?status="+(intent==="add"?"wishlist-added":"wishlist-removed"));
}
