import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { LoginForm } from "@/components/login-form";
import { AuthPageLayout } from "@/components/auth-page-layout";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ setup?: string; next?: string }> }) {
  const user = await getAuthenticatedUser();
  if (user) redirect("/painel");
  const { setup, next } = await searchParams;
  const candidate = next?.startsWith("/") ? new URL(next, "https://homesched.invalid") : null;
  const returnTo = candidate?.origin === "https://homesched.invalid"
    ? `${candidate.pathname}${candidate.search}${candidate.hash}`
    : "/painel";
  return <AuthPageLayout eyebrow="Bem-vindo de volta" title="Acesse sua conta" description="Entre para retomar seus clientes e manter os serviços em dia.">
    <LoginForm setupRequired={setup === "1"} returnTo={returnTo} />
  </AuthPageLayout>;
}
