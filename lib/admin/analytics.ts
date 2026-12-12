import { requireAdmin } from "./data";
import { createSupabaseServer } from "../supabase/server";
import type { Analytics } from "./analytics-model";
export async function readTestAnalytics(from:string,to:string):Promise<Analytics|null>{
 await requireAdmin();
 const db=await createSupabaseServer();
 const {data,error}=await db.rpc("admin_test_analytics",{p_from:from,p_to:to});
 if(error||!data||typeof data!=="object"||Array.isArray(data))return null;
 return data as Analytics;
}
