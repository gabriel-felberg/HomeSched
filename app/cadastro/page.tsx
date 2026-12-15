import Link from "next/link";
import { SignupForm } from "@/components/signup-form";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AuthPageLayout } from "@/components/auth-page-layout";

export default async function SignupPage() {
  if (await getAuthenticatedUser()) redirect("/painel");
  return <AuthPageLayout eyebrow="Comece por aqui" title="Crie sua conta" description="Configure seu espaço e organize clientes e agendamentos em um só lugar.">
    <SignupForm />
    <p className="mt-5 text-center text-sm text-slate-500"><Link href="/login/forgot-password" className="font-medium text-emerald-800 underline decoration-emerald-200 underline-offset-4 hover:decoration-emerald-700">Precisa redefinir sua senha?</Link></p>
  </AuthPageLayout>;
}
