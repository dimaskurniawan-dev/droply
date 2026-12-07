"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "../../../lib/auth";
import { createSupabaseServer } from "../../../lib/supabase/server";
import { categories, statuses, type Category, type ProductStatus } from "../../../lib/products/model";

type Result = { ok: true } | { ok: false; message: string };
const fail = (message: string): Result => ({ ok: false, message });
const field = (form: FormData, key: string) => {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
};
const uuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
function integer(s: string) {
  return /^\d+$/.test(s) && Number.isSafeInteger(Number(s)) ? Number(s) : NaN;
}

export async function saveProduct(form: FormData): Promise<Result> {
  await requireRole(["admin"]);
  const id = field(form, "id");
  const version = field(form, "updated_at");
  const name = field(form, "name");
  const description = field(form, "description");
  const category = field(form, "category") as Category;
  const status = field(form, "status") as ProductStatus;
  const price = integer(field(form, "price"));
  const saleInput = field(form, "sale_price");
  const sale = saleInput ? integer(saleInput) : null;
  const commission = integer(field(form, "commission_percent"));
  if (id && (!uuid(id) || !version || !Number.isFinite(Date.parse(version)))) return fail("Identitas produk tidak valid.");
  if (!name || name.length > 100 || description.length > 5000 || !categories.includes(category) || !statuses.includes(status)) return fail("Periksa nama, deskripsi, kategori, dan status produk.");
  if (!Number.isInteger(price) || price < 1000 || price > 100000000 || (sale !== null && (!Number.isInteger(sale) || sale < 1000 || sale >= price))) return fail("Harga normal Rp1.000–Rp100 juta. Harga promo harus lebih kecil dari harga normal dan minimal Rp1.000.");
  if (!Number.isInteger(commission) || commission < 0 || commission > 100) return fail("Komisi harus berupa angka bulat 0–100%.");
  if (status === "published" && !description) return fail("Isi deskripsi sebelum menandai produk siap publikasi.");
  const db = await createSupabaseServer();
  if (status === "published") {
    if (!id) return fail("Simpan draf, lalu upload cover dan file sebelum publikasi.");
    const { data: assets } = await db.from("products").select("thumbnail_path,file_path").eq("id",id).maybeSingle();
    if (!assets?.thumbnail_path || !assets?.file_path) return fail("Upload cover dan file produk terlebih dahulu.");
  }
  const values = { name, description, category, status, price, sale_price: sale, commission_percent: commission };
  const response = id
    ? await db.from("products").update(values).eq("id", id).eq("updated_at", version).select("id").maybeSingle()
    : await db.from("products").insert(values).select("id").single();
  if (response.error) return fail("Produk gagal disimpan. Periksa koneksi atau migrasi database.");
  if (!response.data) return fail("Produk sudah berubah atau tidak ditemukan. Tutup formulir dan muat ulang halaman.");
  revalidatePath("/admin/products");
  revalidatePath("/");
  return { ok: true };
}

export async function deleteDraft(id: string, version: string): Promise<Result> {
  await requireRole(["admin"]);
  if (!uuid(id) || !Number.isFinite(Date.parse(version))) return fail("Identitas produk tidak valid.");
  const db = await createSupabaseServer();
  const { data, error } = await db.from("products").delete().eq("id", id).eq("status", "draft").eq("updated_at", version).select("id").maybeSingle();
  if (error) return fail("Draf gagal dihapus. Produk dengan aset harus diarsipkan.");
  if (!data) return fail("Draf sudah berubah, memiliki aset, atau tidak tersedia. Arsipkan produk beraset.");
  revalidatePath("/admin/products");
  revalidatePath("/");
  return { ok: true };
}
