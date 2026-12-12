import { getAccount } from "../account/data";
import { requireAffiliateWorkspace } from "../affiliate/data";
import { createSupabaseServer } from "../supabase/server";
import { orderColumns,type TestOrder } from "./model";
export type CommissionDay={day:string;amount:number;sales:number};
export async function readCommissionDaily():Promise<CommissionDay[]|null>{
 const {profile}=await requireAffiliateWorkspace();
 if(profile.role!=="affiliate")return null;
 const db=await createSupabaseServer();
 const {data,error}=await db.rpc("my_test_commission_daily");
 if(error||!data)return null;
 const map=new Map((data as {day:string;amount:number|string;sales:number|string}[]).map(d=>[d.day,{amount:Number(d.amount),sales:Number(d.sales)}]));
 const today=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Jakarta",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
 const end=Date.parse(today+"T00:00:00Z");
 return Array.from({length:30},(_,i)=>{const day=new Date(end-(29-i)*86400000).toISOString().slice(0,10);return {day,...(map.get(day)??{amount:0,sales:0})};});
}
export async function readTestCommissions(){
 const {profile}=await requireAffiliateWorkspace();
 if(profile.role!=="affiliate")return null;
 const db=await createSupabaseServer();
 const {data,error}=await db.from("test_commissions").select("order_id,product_name,amount,created_at").order("created_at",{ascending:false}).limit(100);
 return error?null:(data??[]) as {order_id:string;product_name:string;amount:number;created_at:string}[];
}
export async function readTestLibrary(){
 const {user}=await getAccount();const db=await createSupabaseServer();
 const {data,error}=await db.from("test_orders").select(orderColumns).eq("buyer_id",user.id).eq("status","test_paid").order("created_at",{ascending:false}).limit(100);
 return error?null:(data??[]) as unknown as TestOrder[];
}
