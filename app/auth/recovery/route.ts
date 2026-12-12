import { NextResponse,type NextRequest } from "next/server";
import { createSupabaseServer } from "../../../lib/supabase/server";
import { siteOrigin } from "../../../lib/site/origin";
export const dynamic="force-dynamic";
export async function GET(request:NextRequest){
 const origin=siteOrigin();
 if(!origin)return new NextResponse("Recovery unavailable",{status:503,headers:{"Cache-Control":"no-store","Referrer-Policy":"no-referrer"}});
 const headers={"Cache-Control":"private, no-store","Referrer-Policy":"no-referrer"};
 const fail=()=>NextResponse.redirect(new URL("/forgot-password?status=expired",origin),{headers});
 const code=request.nextUrl.searchParams.get("code"),flowId=request.nextUrl.searchParams.get("sb_flow_id");
 if(!code||code.length>512||flowId&&flowId.length>128)return fail();
 const db=await createSupabaseServer();
 const {data,error}=await db.auth.exchangeCodeForSession(code,flowId?{flowId}:undefined);
 if(error||!data.session)return fail();
 const {data:claims,error:claimError}=await db.auth.getClaims();
 const sid=claims?.claims.session_id;
 if(claimError||typeof sid!=="string")return fail();
 const response=NextResponse.redirect(new URL("/reset-password",origin),{headers});
 // This marker selects the session established by the callback; it is not an auth credential.
 response.cookies.set("droply_recovery_session",sid,{httpOnly:true,sameSite:"lax",secure:origin.startsWith("https:"),path:"/reset-password",maxAge:900});
 return response;
}
