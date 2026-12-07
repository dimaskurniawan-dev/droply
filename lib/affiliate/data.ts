import { cache } from "react";
import { requireRole } from "../auth";
import { getAccount } from "../account/data";
import { createSupabaseServer } from "../supabase/server";
import { readPublicCatalog } from "../products/public-catalog";

export type ApplicationStatus = "pending"|"approved"|"rejected";
export type Application = {status:ApplicationStatus;promotion_plan:string;referral_code:string|null;submitted_at:string;reviewed_at:string|null};
export type QueueRow={user_id:string;display_name:string;promotion_plan:string;status:ApplicationStatus;submitted_at:string;reviewed_at:string|null};
export const requireAffiliateWorkspace=cache(()=>requireRole(["affiliate","admin"]));
export const statusLabels:Record<ApplicationStatus,string>={pending:"Menunggu review",approved:"Disetujui",rejected:"Ditolak"};
export async function readApplication(){
 const {user}=await getAccount();
 const db=await createSupabaseServer();
 const {data,error}=await db.from("affiliate_applications").select("status,promotion_plan,referral_code,submitted_at,reviewed_at").eq("user_id",user.id).maybeSingle();
 return {application:(data as Application|null),available:!error};
}
export async function readAffiliateProducts(){
 await requireAffiliateWorkspace();
 const db=await createSupabaseServer();
 const [products,{data,error}]=await Promise.all([readPublicCatalog(),db.rpc("affiliate_product_rates")]);
 if(error||!data||products===null)return null;
 const rates=new Map((data as {product_id:string;commission_percent:number}[]).map(r=>[r.product_id,r.commission_percent]));
 return products.flatMap(p=>{const rate=rates.get(p.id);return rate===undefined?[]:[{...p,commission_percent:rate}];});
}
export async function readAdminApplications(status:string,page:number){
 await requireRole(["admin"]);
 const db=await createSupabaseServer();
 let request=db.rpc("admin_affiliate_queue",{},{count:"exact"}).select("*");
 if(status)request=request.eq("status",status);
 const start=(page-1)*20;
 const {data,error,count}=await request.order("submitted_at",{ascending:false}).order("user_id").range(start,start+19);
 if(error?.code==="PGRST103")return {rows:[] as QueueRow[],count:count??0};
 if(error||count===null)return null;
 return {rows:(data??[]) as QueueRow[],count};
}
