import { createHmac,timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { supabaseConfig } from "../../../../lib/supabase/config";
import { referralKey,proofNow,signProof } from "../../../../lib/affiliate/referral-proof";
import { gardaConfig,readGardaInvoice } from "../../../../lib/orders/gardapay";
import { uuidPattern } from "../../../../lib/orders/model";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const reply=(status:number,ok=false)=>NextResponse.json({ok},{status,headers:{"Cache-Control":"no-store"}});
const uuid=(v:unknown):v is string=>typeof v==="string"&&uuidPattern.test(v)&&v===v.toLowerCase();
async function readBody(request:Request):Promise<Buffer|null>{
 const reader=request.body?.getReader();if(!reader)return null;
 let size=0;const chunks:Buffer[]=[];
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>8192){await reader.cancel();return null;}chunks.push(Buffer.from(value));}return Buffer.concat(chunks);}finally{reader.releaseLock();}
}
export async function POST(request:Request){
 const secret=process.env.GARDAPAY_WEBHOOK_SECRET?.trim(),key=referralKey(),config=supabaseConfig(),gatewayConfig=gardaConfig();
 if(process.env.GARDAPAY_WEBHOOK_ENABLED!=="true"||!secret||! /^[a-f0-9]{64}$/.test(secret)||!key||!config||!gatewayConfig)return reply(503);
 if(!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))return reply(415);
 const ts=request.headers.get("x-gardapay-timestamp")??"",sig=request.headers.get("x-gardapay-signature")??"";
 if(!/^\d{10}$/.test(ts)||Math.abs(proofNow()-Number(ts))>300||! /^[a-f0-9]{64}$/.test(sig))return reply(401);
 try{
  const raw=await readBody(request);if(!raw)return reply(413);
  const expected=createHmac("sha256",Buffer.from(secret,"hex")).update(ts+".").update(raw).digest();
  if(!timingSafeEqual(expected,Buffer.from(sig,"hex")))return reply(401);
  let event:Record<string,unknown>;
  try{event=JSON.parse(raw.toString("utf8"));}catch{return reply(400);}
  if(!event||event.type!=="invoice.paid"||event.mode!=="test"||!uuid(event.id)||!uuid(event.invoice_id)||typeof event.reference!=="string"||!event.reference.startsWith("droply-test-")||!uuid(event.reference.slice(12))||typeof event.amount!=="number"||!Number.isSafeInteger(event.amount)||event.amount<1000||event.amount>100000000||typeof event.transaction_id!=="string")return reply(400);
  const order=event.reference.slice(12),gateway=event.invoice_id,amount=event.amount;
  // Treat the webhook as a notification only. Re-fetch authoritative sandbox status.
  const invoice=await readGardaInvoice(order,amount,gateway,gatewayConfig.origin);
  if(!invoice||invoice.state!=="paid"||!invoice.transaction||invoice.transaction!==event.transaction_id||invoice.paid===null)return reply(503);
  const stamp=proofNow();
  const db=createClient(config.url,config.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
  const {data,error}=await db.rpc("receive_test_gardapay_webhook_v2",{p_event:event.id,p_order:order,p_origin:gatewayConfig.origin,p_gateway:gateway,p_amount:amount,p_created:invoice.created,p_expires:invoice.expires,p_transaction:invoice.transaction,p_paid:invoice.paid,p_ts:stamp,p_sig:signProof(key,["gardapay-webhook-v2",event.id,order,gatewayConfig.origin,gateway,amount,invoice.created,invoice.expires,invoice.transaction,invoice.paid,stamp])});
  if(error||data!==true)return reply(503);
  // A committed event remains safe to retry even if cache refresh fails.
  revalidatePath("/account","layout");revalidatePath("/admin","layout");revalidatePath("/affiliate","layout");
  return reply(200,true);
 }catch{return reply(503);}
}
