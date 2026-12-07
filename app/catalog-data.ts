import { BookOpen, LayoutTemplate, PenTool } from "lucide-react";

export const categories = [
  { name: "Template", icon: LayoutTemplate, description: "Kerangka kerja siap pakai." },
  { name: "E-book", icon: BookOpen, description: "Panduan untuk ide baru." },
  { name: "Aset desain", icon: PenTool, description: "Elemen visual untuk karyamu." },
] as const;

export type Category = (typeof categories)[number]["name"];
export type Cover = "creator" | "business" | "focus" | "brand";

export interface Product {
  cover: Cover;
  name: string;
  category: Category;
  price: number;
  description: string;
}

export const products: Product[] = [
  { cover: "creator", name: "Creator Starter Kit", category: "Template", price: 49000, description: "Rancang dan susun konten tanpa mulai dari nol." },
  { cover: "business", name: "Digital Business Playbook", category: "E-book", price: 79000, description: "Panduan praktis membangun bisnis digital dari awal." },
  { cover: "focus", name: "Productivity OS", category: "Template", price: 39000, description: "Atur proyek, tugas, dan target dalam satu workspace." },
  { cover: "brand", name: "Brand Design Essentials", category: "Aset desain", price: 99000, description: "Aset visual untuk identitas brand yang konsisten." },
];

export function priceLabel(price: number) {
  return "Rp" + price.toLocaleString("id-ID");
}
