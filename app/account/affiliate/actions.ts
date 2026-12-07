"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "../../../lib/auth";
import { createSupabaseServer } from "../../../lib/supabase/server";
export async function applyAffiliate(form:FormData){
 const {user}=await requireRole(["customer"]);
 const raw=form.get("promotion_plan");
 const plan=typeof raw==="string"?raw.trim():"";
 if(!user.email_confirmed_at||plan.length<10||plan.length>1000||form.get("agreement")!=="yes")redirect("/account/affiliate?status=invalid");
 const db=await createSupabaseServer();
 const {data,error}=await db.rpc("submit_affiliate_application",{p_plan:plan});
 if(error||data!==true)redirect("/account/affiliate?status=failed");
 revalidatePath("/account/affiliate");
 revalidatePath("/admin/affiliates");
 redirect("/account/affiliate?status=submitted");
}
