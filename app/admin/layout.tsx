import type { Metadata } from "next";
import type { ReactNode } from "react";
import { requireAdmin } from "../../lib/admin/data";
import { AdminShell } from "./_components/shell";
import "./admin.css";

export const metadata: Metadata = { title: { default: "Admin | Droply", template: "%s | Droply Admin" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { profile } = await requireAdmin();
  return <AdminShell name={profile.display_name.trim() || "Administrator"}>{children}</AdminShell>;
}
