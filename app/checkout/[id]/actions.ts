"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAccount } from "../../../lib/auth";
import { createSupabaseServer } from "../../../lib/supabase/server";
import { methods,uuidPattern,type Method } from "../../../lib/orders/model";
export async function createOrder(form:FormData){
 const {user}=await requireAccount();
 const id=form.get("product_id"),request=form.get("request_id"),method=form.get("method"),expected=form.get("expected_total");
 if(typeof id!=="string"||!uuidPattern.test(id))redirect("/#produk");
 const back="/checkout/"+id;
 if(!user.email_confirmed_at)redirect(back+"?status=verify");
 if(typeof request!=="string"||!uuidPattern.test(request)||typeof method!=="string"||!methods.includes(method as Method)||typeof expected!=="string"||!/^\d+$/.test(expected)||Number(expected)<1000||Number(expected)>100000000)redirect(back+"?status=invalid");
 const jar=await cookies();
 const validCookie=(key:string)=>{const val=jar.get(key)?.value;return val&&uuidPattern.test(val)?val:null;};
 const db=await createSupabaseServer();
 const {data,error}=await db.rpc("create_test_order",{p_product:id,p_request:request,p_method:method,p_expected_total:Number(expected),p_visit:validCookie("droply_ref_visit"),p_visitor:validCookie("droply_ref_visitor")});
 if(error||typeof data!=="string"||!uuidPattern.test(data))redirect(back+"?status="+(error?.message==="Price changed"?"price":error?.message==="Test order limit"?"limit":"failed"));
 revalidatePath("/account");
 revalidatePath("/account/transactions");
 revalidatePath("/admin/orders");revalidatePath("/admin");
 redirect("/account/transactions/"+data);
}
