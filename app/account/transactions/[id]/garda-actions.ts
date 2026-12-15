"use server";
import { revalidatePath } from "next/cache";
import { requireAccount } from "../../../../lib/auth";
import { createSupabaseServer } from "../../../../lib/supabase/server";
import { referralKey,proofNow,signProof } from "../../../../lib/affiliate/referral-proof";
import { gardaEnabled,gardaConfig,readGardaInvoice } from "../../../../lib/orders/gardapay";
import { uuidPattern } from "../../../../lib/orders/model";
export async function syncGardaPayment(raw:string){
 const {user}=await requireAccount();
 if(typeof raw!=="string"||!uuidPattern.test(raw))return null;
 const id=raw.toLowerCase(),actor=user.id.toLowerCase(),key=referralKey();
 const config=gardaConfig();if(!key||!config)return null;
 const origin=config.origin;
 const db=await createSupabaseServer();
 // Ownership and route checked by database; configuration never switches an existing invoice.
 const route=await db.rpc("my_test_payment_route",{p_order:id});
 if(route.error||(route.data!=="gardapay"&&(route.data!=="none"||!gardaEnabled())))return null;
 const ts=proofNow();
 const reservation=await db.rpc("reserve_test_gardapay_v2",{p_order:id,p_origin:origin,p_ts:ts,p_sig:signProof(key,["gardapay-reserve-v2",actor,id,origin,ts])});
 if(reservation.error||!reservation.data)return null;
 const {amount,gateway_id:gatewayId}=reservation.data as {amount:number;gateway_id:string|null};
 if(!Number.isSafeInteger(amount)||amount<1000||amount>100000000||(gatewayId!==null&&(typeof gatewayId!=="string"||!uuidPattern.test(gatewayId))))return null;
 const invoice=await readGardaInvoice(id,amount,gatewayId,origin);
 if(!invoice)return null;
 const stamp=proofNow();
 const {data,error}=await db.rpc("apply_test_gardapay_v2",{p_order:id,p_origin:origin,p_gateway:invoice.id,p_amount:amount,p_state:invoice.state,p_created:invoice.created,p_expires:invoice.expires,p_transaction:invoice.transaction,p_paid:invoice.paid,p_ts:stamp,p_sig:signProof(key,["gardapay-apply-v2",actor,id,origin,invoice.id,amount,invoice.state,invoice.created,invoice.expires,invoice.transaction,invoice.paid,stamp])});
 if(error||!(data==="pending"||data==="paid"||data==="expired"||data==="cancelled"))return null;
 if(data==="paid"||data==="expired"){revalidatePath("/account","layout");revalidatePath("/admin","layout");revalidatePath("/affiliate","layout");}
 return {state:data as "pending"|"paid"|"expired"|"cancelled",amount,expires:invoice.expires,checkoutUrl:invoice.checkoutUrl};
}
