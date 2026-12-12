import { redirect } from "next/navigation";
import { createSupabaseServer } from "./supabase/server";
import { supabaseConfig } from "./supabase/config";

export type Role = "customer" | "affiliate" | "admin";

export async function requireAccount() {
  if (!supabaseConfig()) redirect("/login?status=setup");
  const supabase = await createSupabaseServer();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");
  if (!user.email_confirmed_at) redirect("/login?status=check-email");
  const { data: profile, error: profileError } = await supabase.from("profiles")
    .select("id, display_name, role").eq("id", user.id).single();
  if (profileError || !profile || !["customer", "affiliate", "admin"].includes(profile.role)) {
    throw new Error("Account profile unavailable.");
  }
  return { user, profile: { id: profile.id as string, display_name: profile.display_name as string, role: profile.role as Role } };
}

export async function requireRole(allowed: readonly Role[]) {
  const account = await requireAccount();
  if (!allowed.includes(account.profile.role)) redirect("/account");
  return account;
}
