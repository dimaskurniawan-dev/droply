import { getAccount } from "../account/data";
import { requireRole } from "../auth";
import { createSupabaseServer } from "../supabase/server";
import { orderColumns,type TestOrder,type AdminTestOrder } from "./model";
export const pageSize=20;
export async function countMyTestOrders(){
 const {user}=await getAccount();const db=await createSupabaseServer();
 const {count,error}=await db.from("test_orders").select("id",{count:"exact",head:true}).eq("buyer_id",user.id);
 return error?null:count;
}
export async function readMyOrders(page:number){
 const {user}=await getAccount();const db=await createSupabaseServer();
 const {data,error,count}=await db.from("test_orders").select(orderColumns,{count:"exact"}).eq("buyer_id",user.id).order("created_at",{ascending:false}).order("id").range((page-1)*pageSize,page*pageSize-1);
 if(error?.code==="PGRST103")return {rows:[] as TestOrder[],count:count??0};
 return error||count===null?null:{rows:(data??[]) as unknown as TestOrder[],count};
}
export async function readMyOrder(id:string){
 const {user}=await getAccount();const db=await createSupabaseServer();
 const {data,error}=await db.from("test_orders").select(orderColumns).eq("buyer_id",user.id).eq("id",id).maybeSingle();
 return {order:data as unknown as TestOrder|null,error:!!error};
}
export async function readAdminOrders(page:number,status:string){
 await requireRole(["admin"]);const db=await createSupabaseServer();
 let req=db.rpc("admin_test_orders",{},{count:"exact"}).select("*");
 if(status)req=req.eq("status",status);
 const {data,error,count}=await req.order("created_at",{ascending:false}).order("id").range((page-1)*pageSize,page*pageSize-1);
 if(error?.code==="PGRST103")return {rows:[] as AdminTestOrder[],count:count??0};
 return error||count===null?null:{rows:(data??[]) as AdminTestOrder[],count};
}
