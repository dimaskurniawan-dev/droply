import { readProducts, productsPageSize } from "../../../lib/admin/products";
import { categories, statuses, type Category, type ProductStatus } from "../../../lib/products/model";
import { ProductWorkspace } from "./workspace";

export const metadata = { title: "Produk" };
export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const get = (key: string) => typeof params[key] === "string" ? params[key] as string : "";
  const query = get("q").trim().slice(0, 100);
  const category = categories.includes(get("category") as Category) ? get("category") : "";
  const status = statuses.includes(get("status") as ProductStatus) ? get("status") : "";
  const rawPage = Number(get("page"));
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? Math.min(rawPage, 100000) : 1;
  const result = await readProducts(query, category, status, page);
  return <ProductWorkspace key={JSON.stringify([query,category,status,page])} result={result} query={query} category={category} status={status} page={page} pageSize={productsPageSize}/>;
}
