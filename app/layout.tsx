import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Droply — Produk digital untuk ide besar",
  description: "Temukan template, panduan dan aset digital untuk membangun karya berikutnya."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="id"><body>{children}</body></html>;
}
