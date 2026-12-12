import { randomUUID } from "node:crypto";
import { NextResponse,type NextRequest } from "next/server";
import { createSupabaseServer } from "../../../lib/supabase/server";
import { supabaseConfig } from "../../../lib/supabase/config";
export const dynamic="force-dynamic";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const week=7*24*60*60;
export async function GET(request:NextRequest,{params}:{params:Promise<{code:string}>}){
 const {code}=await params;
 const product=request.nextUrl.searchParams.get("product");
 const target=new URL("/",request.url);
 target.hash="produk";
 const response=NextResponse.redirect(target,303);
 response.headers.set("Cache-Control","private, no-store");
 response.headers.set("Referrer-Policy","no-referrer");
 // Skip recognizable speculative requests. Automated requests may still inflate visits.
 if(!/^[a-f0-9]{32}$/.test(code)||(product!==null&&!uuid.test(product))||!supabaseConfig()||
 request.headers.get("purpose")==="prefetch"||request.headers.get("sec-purpose")?.includes("prefetch")||
 request.headers.has("next-router-prefetch"))return response;
 const previous=request.cookies.get("droply_ref_visitor")?.value;
 const visitor=previous&&uuid.test(previous)?previous:randomUUID();
 try{
  const db=await createSupabaseServer();
  const {data,error}=await db.rpc("record_referral_visit",{p_code:code,p_product:product,p_visitor:visitor});
  if(error||typeof data!=="string"||!uuid.test(data))return response;
  if(product){target.hash="product-"+product;response.headers.set("Location",target.toString());}
  const options={httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax" as const,path:"/",maxAge:week};
  response.cookies.set("droply_ref_visitor",visitor,options);
  response.cookies.set("droply_ref_visit",data,options);
 }catch{ /* Catalog remains accessible if analytics is unavailable. */ }
 return response;
}
