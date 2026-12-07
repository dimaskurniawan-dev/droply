import { AuthPanel } from "../auth/auth-panel";
export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  return <AuthPanel mode="register" status={(await searchParams).status} />;
}
