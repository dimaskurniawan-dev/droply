"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "../../../lib/auth";
import { createSupabaseServer } from "../../../lib/supabase/server";
import { uuidPattern } from "../../../lib/orders/model";
export async function walletReview(form:FormData){
 await requireRole(["admin"]);
 const id=form.get("id"),action=form.get("operation");
 if(typeof id!=="string"||!uuidPattern.test(id)||!["release","approve","reject"].includes(String(action)))redirect("/admin/withdrawals?result=failed");
 const db=await createSupabaseServer();
 const {data,error}=action==="release"?await db.rpc("release_test_commission",{p_order:id}):await db.rpc("review_test_withdrawal",{p_id:id,p_approve:action==="approve"});
 revalidatePath("/admin/withdrawals");revalidatePath("/affiliate/wallet");revalidatePath("/affiliate");
 redirect("/admin/withdrawals?result="+(error||data!==true?"failed":String(action)));
}
