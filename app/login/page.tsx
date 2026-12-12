import { AuthPanel } from "../auth/auth-panel";
import { safeCheckoutReturn } from "../../lib/orders/model";
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ status?: string; next?: string }> }) {
  const p=await searchParams;
  return <AuthPanel mode="login" status={p.status} next={safeCheckoutReturn(p.next) || undefined} />;
}
