import { LayoutDashboard, Package, Settings2, UsersRound } from "lucide-react";

export const navigation = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/admin/products", label: "Produk", icon: Package },
  { href: "/admin/users", label: "Pengguna", icon: UsersRound },
  { href: "/admin/settings", label: "Pengaturan", icon: Settings2 },
] as const;
