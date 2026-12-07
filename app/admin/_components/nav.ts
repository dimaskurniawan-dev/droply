import { LayoutDashboard, Package, Settings2, UsersRound, Waypoints } from "lucide-react";

export const navigation = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/admin/products", label: "Produk", icon: Package },
  { href: "/admin/users", label: "Pengguna", icon: UsersRound },
  { href: "/admin/affiliates", label: "Affiliate", icon: Waypoints },
  { href: "/admin/settings", label: "Pengaturan", icon: Settings2 },
] as const;
