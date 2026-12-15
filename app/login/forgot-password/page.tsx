import { PasswordResetRequestForm } from "@/components/password-reset-forms";

export default function ForgotPasswordPage() {
  return <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
    <section className="w-full max-w-md rounded-2xl bg-white p-7 shadow-sm sm:p-9">
      <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">HomeSched</p>
      <h1 className="mt-2 text-2xl font-bold">Redefinir senha</h1>
      <p className="mb-6 mt-2 text-sm text-slate-600">Informe o e-mail da conta para receber um link seguro.</p>
      <PasswordResetRequestForm />
    </section>
  </main>;
}
