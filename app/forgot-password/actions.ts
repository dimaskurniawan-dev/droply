"use server";
import { redirect } from "next/navigation";
import { createSupabaseServer } from "../../lib/supabase/server";
import { siteOrigin } from "../../lib/site/origin";
import { supabaseConfig } from "../../lib/supabase/config";
export async function sendRecovery(form:FormData){
 const email=form.get("email"),origin=siteOrigin();
 if(!origin||!supabaseConfig())redirect("/forgot-password?status=setup");
 if(typeof email!=="string"||email.trim().length>254||!/^\S+@\S+\.\S+$/.test(email.trim()))redirect("/forgot-password?status=invalid");
 const db=await createSupabaseServer();
 // Same response for all addresses, including provider/rate-limit failures.
 await db.auth.resetPasswordForEmail(email.trim(),{redirectTo:origin+"/auth/recovery"});
 redirect("/forgot-password?status=sent");
}
