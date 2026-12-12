"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAccount } from "../../../lib/auth";
import { createSupabaseServer } from "../../../lib/supabase/server";
import { uuidPattern } from "../../../lib/orders/model";
export async function cancelOrder(form:FormData){
 await requireAccount();const id=form.get("id");
 if(typeof id!=="string"||!uuidPattern.test(id))redirect("/account/transactions");
 const db=await createSupabaseServer();
 const {data,error}=await db.rpc("cancel_test_order",{p_order:id});
 revalidatePath("/account/transactions");revalidatePath("/admin/orders");revalidatePath("/admin");
 redirect("/account/transactions/"+id+"?status="+(error||data!==true?"failed":"cancelled"));
}
