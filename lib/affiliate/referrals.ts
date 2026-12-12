import { requireAffiliateWorkspace,readApplication } from "./data";
import { createSupabaseServer } from "../supabase/server";
export type ReferralStats={total:number;days:{day:string;visits:number}[]};
export async function readReferralStats():Promise<ReferralStats|null>{
 const [{profile},{application}]=await Promise.all([requireAffiliateWorkspace(),readApplication()]);
 if(profile.role!=="affiliate"||application?.status!=="approved")return null;
 const db=await createSupabaseServer();
 const {data,error}=await db.rpc("my_referral_daily");
 if(error||!data)return null;
 const rows=data as {day:string;visits:number|string}[];
 const counts=new Map(rows.map(r=>[r.day,Number(r.visits)]));
 const today=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Jakarta",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
 const end=Date.parse(today+"T00:00:00Z");
 const days=Array.from({length:30},(_,i)=>{
  const day=new Date(end-(29-i)*86400000).toISOString().slice(0,10);
  return {day,visits:counts.get(day)??0};
 });
 return {total:days.reduce((sum,d)=>sum+d.visits,0),days};
}
