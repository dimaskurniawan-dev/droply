"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServer } from "../../lib/supabase/server";
import { safeCheckoutReturn } from "../../lib/orders/model";
import { supabaseConfig } from "../../lib/supabase/config";

function value(form: FormData, key: string) {
  const item = form.get(key);
  return typeof item === "string" ? item : "";
}

export async function login(form: FormData) {
  const next = safeCheckoutReturn(value(form, "next"));
  const failure = (status: string) => "/login?"+new URLSearchParams({status,...(next?{next}:{})});
  if (!supabaseConfig()) redirect(failure("setup"));
  const email = value(form, "email").trim();
  const password = value(form, "password");
  if (!email || email.length > 254 || !password || password.length > 128) redirect(failure("invalid"));
  const supabase = await createSupabaseServer();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect(failure("invalid"));
  const {data:level}=await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if(level?.nextLevel==="aal2"&&level.currentLevel!=="aal2")redirect("/auth/mfa?"+new URLSearchParams({next:next||"/account"}));
  redirect(next || "/account");
}

export async function register(form: FormData) {
  if (!supabaseConfig()) redirect("/register?status=setup");
  const email = value(form, "email").trim();
  const password = value(form, "password");
  const name = value(form, "display_name").trim();
  if (!name || name.length > 80 || !email || email.length > 254 || password.length < 10 || password.length > 128) redirect("/register?status=invalid");
  const supabase = await createSupabaseServer();
  const { data, error } = await supabase.auth.signUp({
    email, password, options: { data: { display_name: name } },
  });
  if (error) redirect("/register?status=failed");
  if (data.session) redirect("/account");
  redirect("/login?status=check-email");
}

export async function logout() {
  if (!supabaseConfig()) redirect("/login");
  const supabase = await createSupabaseServer();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) redirect("/account?status=logout-failed");
  const jar=await cookies();
  for(const name of ["droply_ref_visitor","droply_ref_visit"])jar.set(name,"",{path:"/",maxAge:0,httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production"});
  redirect("/login");
}
