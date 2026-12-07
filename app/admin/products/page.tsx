import { requireAdmin } from "../../../lib/admin/data";
import { ProductWorkspace } from "./workspace";

export const metadata = { title: "Produk" };
export default async function ProductsPage() {
  await requireAdmin();
  return <ProductWorkspace />;
}
