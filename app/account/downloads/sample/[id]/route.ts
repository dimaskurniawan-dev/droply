import { NextResponse } from "next/server";
import { createSupabaseServer } from "../../../../../lib/supabase/server";
import { uuidPattern } from "../../../../../lib/orders/model";
export const dynamic="force-dynamic";
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 const headers={"Cache-Control":"private, no-store"};
 if(!uuidPattern.test(id))return new NextResponse("Not found",{status:404,headers});
 const db=await createSupabaseServer();
 const {data:{user},error:authError}=await db.auth.getUser();
 if(authError||!user||!user.email_confirmed_at)return new NextResponse("Unauthorized",{status:401,headers});
 const {data,error}=await db.from("test_orders").select("id").eq("buyer_id",user.id).eq("id",id).eq("status","test_paid").maybeSingle();
 if(error||!data)return new NextResponse("Not found",{status:404,headers});
 return new NextResponse("DROPLY - SAMPLE TEST DOWNLOAD\nThis is a synthetic test file. No real purchase or product license is granted.\nTest order: "+id+"\n",{headers:{...headers,"Content-Type":"text/plain; charset=utf-8","Content-Disposition":"attachment; filename=\"droply-test.txt\"","X-Content-Type-Options":"nosniff"}});
}
