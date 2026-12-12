"use server";
import { referralKey,proofNow,signProof,readVisitor,readVisit,visitorCookie,visitCookie } from "../../../lib/affiliate/referral-proof";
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
 const key=referralKey();if(!key)redirect(back+"?status=security-setup");
 const jar=await cookies();
 const visitor=readVisitor(key,jar.get(visitorCookie)?.value);
 const visit=readVisit(key,jar.get(visitCookie)?.value,visitor);
 const boundVisitor=visit?visitor:null;
 const ts=proofNow(),total=Number(expected),product=id.toLowerCase(),requestId=request.toLowerCase();
 const db=await createSupabaseServer();
 const {data,error}=await db.rpc("create_signed_test_order",{p_product:product,p_request:requestId,p_method:method,p_expected_total:total,p_visit:visit,p_visitor:boundVisitor,p_ts:ts,p_sig:signProof(key,["rpc-order-v1",user.id.toLowerCase(),product,requestId,method,total,visit,boundVisitor,ts])});
 if(error||typeof data!=="string"||!uuidPattern.test(data))redirect(back+"?status="+(error?.message==="Invalid server proof"?"security-setup":error?.message==="Price changed"?"price":error?.message==="Test order limit"?"limit":"failed"));
 revalidatePath("/account");
 revalidatePath("/account/transactions");
 revalidatePath("/admin/orders");revalidatePath("/admin");
 redirect("/account/transactions/"+data);
}
