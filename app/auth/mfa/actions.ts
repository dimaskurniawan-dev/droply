"use server";
import { redirect } from "next/navigation";
import { requireBaseAccount } from "../../../lib/auth";
import { createSupabaseServer } from "../../../lib/supabase/server";
import { uuidPattern,safeCheckoutReturn } from "../../../lib/orders/model";
export type EnrollmentState={id?:string;qr?:string;secret?:string;error?:string};
export async function enrollMfa(_previous:EnrollmentState,_form:FormData):Promise<EnrollmentState>{
 const {profile}=await requireBaseAccount();
 if(profile.role!=="admin")return {error:"Pengaturan ini khusus administrator."};
 const db=await createSupabaseServer();
 const {data:levels,error:levelError}=await db.auth.mfa.getAuthenticatorAssuranceLevel();
 if(levelError||!levels||levels.nextLevel==="aal2")return {error:"Authenticator sudah terdaftar atau status tidak tersedia. Muat ulang halaman."};
 const {data:factors,error:listError}=await db.auth.mfa.listFactors();
 if(listError||!factors)return {error:"Tidak dapat memeriksa authenticator."};
 for(const f of factors.all.filter(f=>f.factor_type==="totp"&&f.status==="unverified")){
  const {error}=await db.auth.mfa.unenroll({factorId:f.id});
  if(error)return {error:"Setup sebelumnya belum dapat dibersihkan. Coba lagi nanti."};
 }
 const {data,error}=await db.auth.mfa.enroll({factorType:"totp",friendlyName:"Droply Admin",issuer:"Droply"});
 if(error||!data)return {error:"Authenticator belum dapat disiapkan. Periksa konfigurasi MFA Supabase."};
 return {id:data.id,qr:data.totp.qr_code,secret:data.totp.secret};
}
export async function verifyMfa(form:FormData){
 await requireBaseAccount();
 const id=form.get("factor_id"),code=form.get("code"),next=form.get("next");
 const back=next==="/reset-password"?"/reset-password":safeCheckoutReturn(next)||"/account";
 const fail="/auth/mfa?"+new URLSearchParams({status:"invalid",next:back});
 if(typeof id!=="string"||!uuidPattern.test(id)||typeof code!=="string"||!/^\d{6}$/.test(code.trim()))redirect(fail);
 const db=await createSupabaseServer();
 const {data:factors,error:listError}=await db.auth.mfa.listFactors();
 if(listError||!factors?.all.some(f=>f.id===id&&f.factor_type==="totp"))redirect(fail);
 const {error}=await db.auth.mfa.challengeAndVerify({factorId:id,code:code.trim()});
 if(error)redirect(fail);
 const {data:level,error:levelError}=await db.auth.mfa.getAuthenticatorAssuranceLevel();
 if(levelError||level?.currentLevel!=="aal2")redirect(fail);
 redirect(back);
}
