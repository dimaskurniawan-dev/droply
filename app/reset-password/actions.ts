"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { recoveryAccount } from "../../lib/recovery";
export async function resetPassword(form:FormData){
 const account=await recoveryAccount();
 if(!account)redirect("/forgot-password?status=expired");
 const {db}=account;
 const {data:level,error:levelError}=await db.auth.mfa.getAuthenticatorAssuranceLevel();
 if(levelError||!level)redirect("/reset-password?status=failed");
 if(level.nextLevel==="aal2"&&level.currentLevel!=="aal2")redirect("/auth/mfa?next=%2Freset-password");
 const pw=form.get("password"),confirm=form.get("confirm");
 if(typeof pw!=="string"||pw.length<10||pw.length>128||pw!==confirm)redirect("/reset-password?status=invalid");
 const {error}=await db.auth.updateUser({password:pw});
 if(error)redirect("/reset-password?status=failed");
 const jar=await cookies();jar.set("droply_recovery_session","",{path:"/reset-password",maxAge:0,httpOnly:true,sameSite:"lax"});
 const {error:logoutError}=await db.auth.signOut({scope:"global"});
 if(logoutError)redirect("/account?status=logout-failed");
 redirect("/login?status=password-updated");
}
