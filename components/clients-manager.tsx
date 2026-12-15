"use client";

import { useCallback, useEffect, useState } from "react";
import { Mail, MapPin, MapPinned, MessageSquareText, Pencil, Phone, Search, Trash2, UserPlus } from "lucide-react";
import { ClientForm, type ClientFormValue } from "./client-form";

type Client = ClientFormValue & { id: string; _count?: { schedules: number } };

function smsHref(phone: string) {
  const recipient = phone.trim().replace(/[^\d+]/g, "");
  return `sms:${recipient}`;
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toLocaleUpperCase("pt-BR");
}

export function ClientsManager() {
  const [clients, setClients] = useState<Client[]>([]);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [editing, setEditing] = useState<Client | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (q = debouncedQuery) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/clients${q ? `?q=${encodeURIComponent(q)}` : ""}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível carregar os clientes.");
      setClients(data);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível carregar os clientes.");
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery]);

  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  async function remove(client: Client) {
    if (!window.confirm(`Excluir o cadastro de ${client.name}?`)) return;
    try {
      const response = await fetch(`/api/clients/${client.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível excluir o cliente.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível excluir o cliente.");
    }
  }

  return <div className="client-manager">
    <section className="client-form-panel">
      <header className="client-form-heading">
        <span className="client-form-heading-icon"><UserPlus size={21}/></span>
        <div><p className="client-eyebrow">CADASTRO DE CLIENTES</p><h2>{editing ? "Editar cliente" : "Novo cliente"}</h2><p>Guarde os dados e o local de atendimento em um só lugar.</p></div>
      </header>
      <ClientForm key={editing?.id ?? "new"} initial={editing ?? undefined} onSaved={() => { setEditing(null); void load(); }} onCancel={() => setEditing(null)} />
    </section>

    <section className="client-directory-panel">
      <div className="client-directory-heading">
        <div><p className="client-eyebrow">SUA CARTEIRA</p><h2>Clientes cadastrados <span className="client-total">{clients.length}</span></h2><p>Pesquise e acesse rapidamente cada cadastro.</p></div>
        <label className="client-search"><Search size={18} aria-hidden="true"/><span className="sr-only">Pesquisar clientes</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar nome, telefone ou endereço" /></label>
      </div>
      {error && <p role="alert" className="client-error">{error}</p>}
      {loading ? <div className="client-loading"><span className="client-spinner"/>Carregando clientes…</div> : clients.length ? <div className="client-grid">
        {clients.map((client) => <article key={client.id} className="client-card">
          <div className="client-card-top">
            <span className="client-avatar" aria-hidden="true">{initials(client.name)}</span>
            <div className="client-card-name"><h3>{client.name}</h3><p>{client._count?.schedules ?? 0} agendamento(s)</p></div>
          </div>
          <div className="client-card-details">
            {client.email && <p><Mail size={15}/><span>{client.email}</span></p>}
            {client.phone && <p><Phone size={15}/><span>{client.phone}</span></p>}
            {client.address && <p><MapPin size={15}/><span>{client.address}</span></p>}
            {client.latitude !== null && client.longitude !== null && <span className="client-location-badge"><MapPinned size={14}/> Ponto marcado no mapa</span>}
            {!client.email && !client.phone && !client.address && <p className="client-no-details">Sem dados de contato ou endereço.</p>}
          </div>
          <footer className="client-card-actions">
            <div className="client-quick-actions">
              {client.phone && <a href={smsHref(client.phone)} className="client-action-sms" aria-label={`Enviar SMS para ${client.name}`}><MessageSquareText size={16}/>SMS</a>}
              <button onClick={() => setEditing(client)} className="client-action-edit"><Pencil size={15}/>Editar</button>
            </div>
            <button onClick={() => void remove(client)} className="client-action-delete" aria-label={`Excluir ${client.name}`} title="Excluir cliente"><Trash2 size={16}/></button>
          </footer>
        </article>)}
      </div> : <div className="client-empty-state"><span><UserPlus size={22}/></span><h3>Nenhum cliente encontrado</h3><p>Cadastre um cliente ou ajuste sua busca.</p></div>}
    </section>
  </div>;
}
