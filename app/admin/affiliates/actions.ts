"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "../../../lib/auth";
import { createSupabaseServer } from "../../../lib/supabase/server";
export async function reviewAffiliate(form:FormData){
 await requireRole(["admin"]);
 const id=form.get("user_id"),decision=form.get("decision");
 if(typeof id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)||!["approve","reject"].includes(String(decision)))redirect("/admin/affiliates?result=failed");
 const db=await createSupabaseServer();
 const {data,error}=await db.rpc("review_affiliate_application",{p_user:id,p_approve:decision==="approve"});
 if(error||data!==true)redirect("/admin/affiliates?result=failed");
 revalidatePath("/admin/affiliates");
 revalidatePath("/admin/users");
 revalidatePath("/admin");
 redirect("/admin/affiliates?result="+(decision==="approve"?"approved":"rejected"));
}
