"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

function createSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && key ? createBrowserClient(url, key) : null;
}

export function PasswordResetRequestForm() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    const email = String(new FormData(event.currentTarget).get("email") || "").trim();
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("A configuração do Supabase não está disponível.");
      setBusy(false);
      return;
    }
    const redirectTo = `${location.origin}/auth/callback?next=${encodeURIComponent("/auth/update-password")}`;
    const result = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    setBusy(false);
    if (result.error) {
      setError("Não foi possível solicitar o e-mail. Confira a URL de redirecionamento do Supabase.");
      return;
    }
    setMessage("Se houver uma conta para esse e-mail, o Supabase enviará um link de redefinição. Confira sua caixa de entrada.");
  }

  return <form onSubmit={submit} className="space-y-4">
    <label className="block text-sm font-medium">E-mail da conta<input name="email" type="email" autoComplete="email" required className="mt-1" /></label>
    {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {message && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
    <button disabled={busy} className="w-full rounded-lg bg-emerald-700 px-4 py-3 font-semibold text-white disabled:opacity-50">{busy ? "Enviando…" : "Enviar link de redefinição"}</button>
    <p className="text-center text-sm"><Link href="/login" className="font-medium text-emerald-700 hover:underline">Voltar ao login</Link></p>
  </form>;
}

export function PasswordUpdateForm() {
  const [ready, setReady] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) { setReady(false); return; }
    let active = true;
    void supabase.auth.getUser().then(({ data, error: authError }) => {
      if (active) setReady(Boolean(data.user && !authError));
    }).catch(() => { if (active) setReady(false); });
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") || "");
    const confirmation = String(form.get("confirmation") || "");
    if (password !== confirmation) { setError("As senhas não coincidem."); return; }
    setBusy(true);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("A configuração do Supabase não está disponível.");
      setBusy(false);
      return;
    }
    const result = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (result.error) {
      setError("Não foi possível alterar a senha. Solicite um novo link de redefinição.");
      return;
    }
    setMessage("Senha atualizada. Você já pode entrar no HomeSched.");
    await supabase.auth.signOut();
  }

  if (ready === null) return <p role="status" className="text-sm text-slate-600">Validando o link…</p>;
  if (!ready) return <div className="space-y-4"><p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">O link expirou ou não abriu uma sessão válida. Solicite outro link de redefinição.</p><Link href="/login/forgot-password" className="block text-center text-sm font-medium text-emerald-700 hover:underline">Solicitar novo link</Link></div>;
  return <form onSubmit={submit} className="space-y-4">
    <label className="block text-sm font-medium">Nova senha<input name="password" type="password" autoComplete="new-password" minLength={8} required className="mt-1" /></label>
    <label className="block text-sm font-medium">Confirme a nova senha<input name="confirmation" type="password" autoComplete="new-password" minLength={8} required className="mt-1" /></label>
    {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {message && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
    {message ? <Link href="/login" className="block text-center text-sm font-medium text-emerald-700 hover:underline">Ir para o login</Link> : <button disabled={busy} className="w-full rounded-lg bg-emerald-700 px-4 py-3 font-semibold text-white disabled:opacity-50">{busy ? "Salvando…" : "Salvar nova senha"}</button>}
  </form>;
}
