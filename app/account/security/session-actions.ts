"use server";
import { redirect } from "next/navigation";
import { requireAccount } from "../../../lib/auth";
import { createSupabaseServer } from "../../../lib/supabase/server";
export async function revokeOtherSessions(form:FormData){
 await requireAccount();
 if(form.get("confirm")!=="yes")redirect("/account/security?session=confirm");
 const db=await createSupabaseServer();
 const {error}=await db.auth.signOut({scope:"others"});
 redirect("/account/security?session="+(error?"failed":"revoked"));
}
