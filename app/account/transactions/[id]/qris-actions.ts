"use server";
import { revalidatePath } from "next/cache";
import { requireAccount } from "../../../../lib/auth";
import { createSupabaseServer } from "../../../../lib/supabase/server";
import { uuidPattern } from "../../../../lib/orders/model";
import { parseQrisCreate,parseQrisCheck } from "../../../../lib/orders/qris-simulator";
export async function createQrisSimulation(id:string){
 await requireAccount();
 if(typeof id!=="string"||!uuidPattern.test(id))return null;
 const db=await createSupabaseServer();
 const {data,error}=await db.rpc("create_test_qris_invoice",{p_order:id});
 return error?null:parseQrisCreate(data);
}
export async function checkQrisSimulation(id:string){
 await requireAccount();
 if(typeof id!=="string"||!uuidPattern.test(id))return null;
 const db=await createSupabaseServer();
 const {data,error}=await db.rpc("check_test_qris_payment",{p_order:id});
 const result=error?null:parseQrisCheck(data);
 if(result?.paid){
  revalidatePath("/account","layout");revalidatePath("/admin","layout");revalidatePath("/affiliate","layout");
 }
 return result;
}
