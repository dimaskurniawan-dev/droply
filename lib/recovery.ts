import { cookies } from "next/headers";
import { createSupabaseServer } from "./supabase/server";
export async function recoveryAccount(){
 const jar=await cookies();const marker=jar.get("droply_recovery_session")?.value;
 if(!marker)return null;
 const db=await createSupabaseServer();
 const [{data:{user},error},{data:claims,error:claimError}]=await Promise.all([db.auth.getUser(),db.auth.getClaims()]);
 if(error||claimError||!user||!user.email_confirmed_at||claims?.claims.sub!==user.id||claims?.claims.session_id!==marker)return null;
 return {db,user};
}
