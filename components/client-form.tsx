"use client";

import { useState } from "react";
import { LocationPicker } from "@/components/location-picker";

export type ClientFormValue = { name: string; email: string | null; phone: string | null; address: string | null; latitude: number | null; longitude: number | null; notes?: string | null };

export function ClientForm({ initial, onSaved, onCancel }: { initial?: ClientFormValue & { id?: string }; onSaved: () => void; onCancel: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [address, setAddress] = useState(initial?.address ?? "");

  async function submit(formData: FormData) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(initial?.id ? `/api/clients/${initial.id}` : "/api/clients", {
        method: initial?.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(formData.entries()))
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível salvar o cliente.");
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível salvar o cliente.");
    } finally {
      setBusy(false);
    }
  }

  return <form action={submit} className="client-form grid gap-3 md:grid-cols-2">
    <label className="text-sm font-medium">Nome<input name="name" placeholder="Nome do cliente" required minLength={2} maxLength={120} defaultValue={initial?.name ?? ""} className="mt-1" /></label>
    <label className="text-sm font-medium">E-mail<input name="email" type="email" placeholder="E-mail (opcional)" maxLength={254} defaultValue={initial?.email ?? ""} className="mt-1" /></label>
    <label className="text-sm font-medium">Telefone<input name="phone" placeholder="Telefone" maxLength={40} defaultValue={initial?.phone ?? ""} className="mt-1" /></label>
    <label className="text-sm font-medium">Endereço<input name="address" placeholder="Rua, número, bairro, cidade - UF, CEP" maxLength={300} value={address} onChange={(event) => setAddress(event.target.value)} className="mt-1" /></label>
    <LocationPicker address={address} latitude={initial?.latitude ?? null} longitude={initial?.longitude ?? null} />
    <label className="text-sm font-medium md:col-span-2">Observações<textarea name="notes" placeholder="Observações importantes" maxLength={2000} defaultValue={initial?.notes ?? ""} className="mt-1 min-h-20" /></label>
    {error && <p role="alert" className="text-sm text-red-700 md:col-span-2">{error}</p>}
    <div className="flex flex-wrap gap-2 md:col-span-2"><button disabled={busy} className="rounded-lg bg-emerald-700 px-4 py-2 font-medium text-white disabled:opacity-50">{busy ? "Salvando…" : initial?.id ? "Salvar alterações" : "Cadastrar cliente"}</button>{initial?.id && <button type="button" onClick={onCancel} className="rounded-lg border px-4 py-2">Cancelar</button>}</div>
  </form>;
}
