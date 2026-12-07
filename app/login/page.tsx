import { AuthPanel } from "../auth/auth-panel";
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  return <AuthPanel mode="login" status={(await searchParams).status} />;
}
