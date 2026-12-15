"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "../../../lib/auth";
import { createSupabaseServer } from "../../../lib/supabase/server";
import { uuidPattern } from "../../../lib/orders/model";
export async function confirmSimulation(form:FormData){
 await requireRole(["admin"]);
 const id=form.get("id");
 if(typeof id!=="string"||!uuidPattern.test(id))redirect("/admin/orders?result=failed");
 const db=await createSupabaseServer();
 const qris=form.get("qris")==="yes";
 const {data,error}=await db.rpc(qris?"signal_test_qris_payment":"confirm_test_payment",{p_order:id});
 revalidatePath("/admin/orders");revalidatePath("/admin");revalidatePath("/admin/withdrawals");revalidatePath("/account","layout");revalidatePath("/affiliate","layout");
 redirect("/admin/orders?result="+(error||data!==true?"failed":qris?"signaled":"paid"));
}
