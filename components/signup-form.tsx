"use client";

import { useState } from "react";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

export function SignupForm() {
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(formData: FormData) {
    setBusy(true);
    setMessage("");
    setSuccess(false);
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      setMessage("Configure a URL e a chave pública do Supabase no .env.local para habilitar o cadastro.");
      setBusy(false);
      return;
    }

    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");
    const confirmation = String(formData.get("confirmation") || "");
    if (password !== confirmation) {
      setMessage("As senhas não conferem.");
      setBusy(false);
      return;
    }

    try {
      const supabase = createBrowserClient(url, key);
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name },
          emailRedirectTo: `${window.location.origin}/auth/callback`
        }
      });
      if (error) {
        if (error.code === "user_already_exists") {
          setMessage("Já existe uma conta com este e-mail. Entre na sua conta ou redefina a senha.");
          return;
        }
        setMessage("Não foi possível criar a conta. Verifique o e-mail, os requisitos da senha e se o cadastro está habilitado no Supabase.");
        return;
      }
      if (data.session) {
        window.location.assign("/painel");
        return;
      }
      setSuccess(true);
      setMessage("Conta criada. Confira seu e-mail e confirme o endereço antes de entrar.");
    } catch {
      setMessage("Não foi possível conectar ao serviço de cadastro. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return <form action={submit} className="space-y-4">
    <label className="block text-sm font-medium">Nome<input className="mt-1" name="name" type="text" autoComplete="name" maxLength={100} required /></label>
    <label className="block text-sm font-medium">E-mail<input className="mt-1" name="email" type="email" autoComplete="email" required /></label>
    <label className="block text-sm font-medium">Senha<input className="mt-1" name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
    <label className="block text-sm font-medium">Confirme a senha<input className="mt-1" name="confirmation" type="password" autoComplete="new-password" minLength={8} required /></label>
    {message && <p role="status" className={`rounded-lg p-3 text-sm ${success ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>{message}</p>}
    <button disabled={busy} className="w-full rounded-lg bg-emerald-700 px-4 py-3 font-semibold text-white disabled:opacity-50">{busy ? "Criando conta…" : "Criar conta"}</button>
    <p className="text-center text-sm text-slate-600">Já tem conta? <Link href="/login" className="font-medium text-emerald-700 hover:underline">Entrar</Link></p>
  </form>;
}
