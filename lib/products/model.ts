export const categories = ["Template", "E-book", "Aset desain", "Source code", "Software & tools", "Lainnya"] as const;
export const statuses = ["draft", "published", "archived"] as const;
export type Category = typeof categories[number];
export type ProductStatus = typeof statuses[number];
export type Product = {
  id: string;
  name: string;
  description: string;
  category: Category;
  price: number;
  sale_price: number | null;
  commission_percent: number;
  status: ProductStatus;
  created_at: string;
  updated_at: string;
};
export const statusLabels: Record<ProductStatus, string> = { draft: "Draf", published: "Siap publikasi", archived: "Arsip" };
export const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");
export const productColumns = "id,name,description,category,price,sale_price,commission_percent,status,created_at,updated_at";
