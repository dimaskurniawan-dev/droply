"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "../../../lib/auth";
import { createSupabaseServer } from "../../../lib/supabase/server";
import { uuidPattern } from "../../../lib/orders/model";
import { minimumTestWithdrawal,maximumTestWithdrawal } from "../../../lib/affiliate/wallet-model";
export async function requestWithdrawal(form:FormData){
 await requireRole(["affiliate"]);
 const id=form.get("request_id"),raw=form.get("amount");
 if(typeof id!=="string"||!uuidPattern.test(id)||typeof raw!=="string"||!/^\d{1,9}$/.test(raw)||Number(raw)<minimumTestWithdrawal||Number(raw)>maximumTestWithdrawal)redirect("/affiliate/wallet?result=invalid");
 const db=await createSupabaseServer();
 const {data,error}=await db.rpc("request_test_withdrawal",{p_request:id,p_amount:Number(raw)});
 revalidatePath("/affiliate/wallet");revalidatePath("/affiliate");revalidatePath("/admin/withdrawals");
 redirect("/affiliate/wallet?result="+(error?.message==="Insufficient test balance"?"balance":error?.message==="Withdrawal limit"?"limit":error||typeof data!=="string"?"failed":"requested"));
}
