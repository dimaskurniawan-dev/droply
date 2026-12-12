import { LayoutDashboard, Package, Receipt, Settings2, ShieldCheck, UsersRound, Wallet, Waypoints } from "lucide-react";

export const navigation = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/admin/products", label: "Produk", icon: Package },
  { href: "/admin/orders", label: "Pesanan", icon: Receipt },
  { href: "/admin/users", label: "Pengguna", icon: UsersRound },
  { href: "/admin/affiliates", label: "Affiliate", icon: Waypoints },
  { href: "/admin/withdrawals", label: "Pencairan", icon: Wallet },
  { href: "/admin/security", label: "Audit keamanan", icon: ShieldCheck },
  { href: "/admin/settings", label: "Pengaturan", icon: Settings2 },
] as const;
