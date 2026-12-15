"use client";

import { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import Link from "next/link";

export function LoginForm({ setupRequired, returnTo }: { setupRequired: boolean; returnTo: string }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(formData: FormData) {
    setBusy(true);
    setMessage("");
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      setMessage("Configure a URL e a chave pública do Supabase no .env.local para habilitar o acesso.");
      setBusy(false);
      return;
    }
    const supabase = createBrowserClient(url, key);
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");
    const result = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (result.error) {
      setMessage("Não foi possível autenticar. Confira os dados ou a configuração do provedor.");
      return;
    }
    location.assign(returnTo);
  }

  return <form action={submit} className="space-y-4">
    <label className="block text-sm font-medium">E-mail<input className="mt-1" name="email" type="email" autoComplete="email" required /></label>
    <label className="block text-sm font-medium">Senha<input className="mt-1" name="password" type="password" autoComplete="current-password" minLength={8} required /></label>
    {message && <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{message}</p>}
    {setupRequired && !message && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Configure as variáveis públicas do Supabase para iniciar.</p>}
    <button disabled={busy} className="w-full rounded-lg bg-emerald-700 px-4 py-3 font-semibold text-white disabled:opacity-50">Entrar</button>
    <p className="text-center text-sm"><Link href="/login/forgot-password" className="font-medium text-emerald-700 hover:underline">Esqueci minha senha</Link></p>
    <p className="text-center text-sm text-slate-600">Ainda não tem conta? <Link href="/cadastro" className="font-medium text-emerald-700 hover:underline">Cadastre-se</Link></p>
  </form>;
}
