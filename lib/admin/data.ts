import { cache } from "react";
import { requireRole, type Role } from "../auth";
import { createSupabaseServer } from "../supabase/server";

export const requireAdmin = cache(() => requireRole(["admin"]));
export const pageSize = 20;

export interface DirectoryEntry {
  id: string;
  display_name: string;
  role: Role;
}

export async function readProfileCounts() {
  await requireAdmin();
  const db = await createSupabaseServer();
  const { data, error } = await db.rpc("admin_profile_counts");
  if (error || !data) return null;
  const counts: Record<Role, number> = { admin: 0, affiliate: 0, customer: 0 };
  for (const row of data as { role: Role; total: number }[]) {
    counts[row.role] = Number(row.total);
  }
  return counts;
}

export async function readDirectory(query: string, role: Role | "", page: number) {
  await requireAdmin();
  const db = await createSupabaseServer();
  let request = db.rpc("admin_profile_directory", {}, { count: "exact" }).select("id,display_name,role");
  if (query) request = request.ilike("display_name", "%" + query.replace(/[\\%_]/g, "\\$&") + "%");
  if (role) request = request.eq("role", role);
  const start = (page - 1) * pageSize;
  const { data, count, error } = await request.order("display_name").order("id").range(start, start + pageSize - 1);
  // PostgREST uses 416 when a previously valid page has fallen outside the result set.
  if (error?.code === "PGRST103") return { rows: [], count: 0 };
  if (error || count === null) return null;
  return { rows: (data ?? []) as DirectoryEntry[], count };
}
