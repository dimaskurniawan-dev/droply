import { randomUUID } from "node:crypto";
import { NextResponse,type NextRequest } from "next/server";
import { createSupabaseServer } from "../../../lib/supabase/server";
import { supabaseConfig } from "../../../lib/supabase/config";
import { uuidPattern } from "../../../lib/orders/model";
import { referralKey,proofNow,signProof,readVisitor,issueVisitor,issueVisit,visitorCookie,visitCookie,referralWeek } from "../../../lib/affiliate/referral-proof";
export const dynamic="force-dynamic";
export async function GET(request:NextRequest,{params}:{params:Promise<{code:string}>}){
 const {code}=await params;
 const product=request.nextUrl.searchParams.get("product")?.toLowerCase()??null;
 const target=new URL("/",request.url);target.hash="produk";
 const response=NextResponse.redirect(target,303);
 response.headers.set("Cache-Control","private, no-store");response.headers.set("Referrer-Policy","no-referrer");
 const key=referralKey();
 if(!key||!supabaseConfig()||!/^[a-f0-9]{32}$/.test(code)||(product!==null&&!uuidPattern.test(product))||
 request.headers.get("purpose")==="prefetch"||request.headers.get("sec-purpose")?.includes("prefetch")||request.headers.has("next-router-prefetch"))return response;
 // A valid browser signature is required before reusing a visitor ID.
 const visitor=readVisitor(key,request.cookies.get(visitorCookie)?.value)??randomUUID();
 try{
  const db=await createSupabaseServer();
  const {data:{user}}=await db.auth.getUser();
  const actor=user?.id.toLowerCase()??null,ts=proofNow();
  const {data,error}=await db.rpc("record_signed_referral_visit",{p_code:code,p_product:product,p_visitor:visitor,p_ts:ts,p_sig:signProof(key,["rpc-visit-v1",code,product,visitor,actor,ts])});
  if(error||typeof data!=="string"||!uuidPattern.test(data))return response;
  if(product){target.hash="product-"+product;response.headers.set("Location",target.toString());}
  const options={httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax" as const,path:"/",maxAge:referralWeek};
  const exp=proofNow()+referralWeek;
  response.cookies.set(visitorCookie,issueVisitor(key,visitor,exp),options);
  response.cookies.set(visitCookie,issueVisit(key,data.toLowerCase(),visitor,exp),options);
 }catch{ /* Catalog remains accessible if referral tracking is unavailable. */ }
 return response;
}
