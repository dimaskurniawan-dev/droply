import { requireAdmin } from "./data";
import { createSupabaseServer } from "../supabase/server";
import { productColumns, type Product } from "../products/model";

export const productsPageSize = 20;

export async function readProducts(query: string, category: string, status: string, page: number) {
  await requireAdmin();
  const db = await createSupabaseServer();
  let request = db.from("products").select(productColumns, { count: "exact" });
  if (query) request = request.ilike("name", "%" + query.replace(/[\\%_]/g, "\\$&") + "%");
  if (category) request = request.eq("category", category);
  if (status) request = request.eq("status", status);
  const start = (page - 1) * productsPageSize;
  const { data, error, count } = await request.order("updated_at", { ascending: false }).order("id").range(start, start + productsPageSize - 1);
  if (error?.code === "PGRST103") return { rows: [] as Product[], count: count ?? 0 };
  if (error || count === null) return null;
  return { rows: (data ?? []) as Product[], count };
}
