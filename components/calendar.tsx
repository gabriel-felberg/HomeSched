"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin, { type DateClickArg } from "@fullcalendar/interaction";
import type { EventClickArg, EventDropArg, EventInput, EventContentArg } from "@fullcalendar/core";
import ptBrLocale from "@fullcalendar/core/locales/pt-br";

type Client = { id: string; name: string; address: string | null };
type Schedule = { id: string; title: string; description: string | null; startAt: string; endAt: string; status: string; address: string | null; clientId: string; client: Client };
type Status = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
const labels: Record<Status, string> = { PENDING: "Pendente", CONFIRMED: "Confirmado", COMPLETED: "Concluído", CANCELLED: "Cancelado" };

function renderEventContent(info: EventContentArg) {
  if (info.view.type.startsWith("timeGrid")) {
    return <div className="schedule-timegrid-event-content">
      {info.timeText && <span className="schedule-timegrid-event-time">{info.timeText}</span>}
      <span className="schedule-timegrid-event-title" title={info.event.title}>{info.event.title}</span>
    </div>;
  }
  return <div className="schedule-event-content">
    {info.timeText && <span className="schedule-event-time">{info.timeText}</span>}
    <span className="schedule-event-title">{info.event.title}</span>
  </div>;
}

function localDateTime(date: Date) {
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export function ScheduleCalendar() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [events, setEvents] = useState<EventInput[]>([]);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const clientsFetchStarted = useRef(false);
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Schedule | null>(null);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [serviceAddress, setServiceAddress] = useState("");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (debouncedQuery.trim()) params.set("q", debouncedQuery.trim());
      if (statusFilter) params.set("status", statusFilter);
      const response = await fetch(`/api/schedules?${params}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível carregar a agenda.");
      setSchedules(data);
      setEvents(data.map((item: Schedule) => ({
        id: item.id,
        title: `${item.title} · ${item.client.name}`,
        start: item.startAt,
        end: item.endAt,
        classNames: [`schedule-event-${item.status.toLowerCase()}`],
        backgroundColor: "#edf4f8",
        borderColor: "transparent",
        textColor: "#193655"
      })));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível carregar a agenda.");
    }
  }, [debouncedQuery, statusFilter]);

  useEffect(() => {
    void load();
    if (clientsFetchStarted.current) return;
    clientsFetchStarted.current = true;
    fetch("/api/clients", { cache: "no-store" }).then((r) => r.json()).then((data) => {
      if (Array.isArray(data)) setClients(data);
    }).catch(() => setError("Não foi possível carregar os clientes."));
  }, [load]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  function openNew(start: Date, end?: Date) {
    const startDate = new Date(start);
    startDate.setMinutes(0, 0, 0);
    if (startDate.getHours() === 0) startDate.setHours(9);
    const endDate = end ? new Date(end) : new Date(startDate.getTime() + 60 * 60 * 1000);
    if (!end || endDate <= startDate || endDate.getHours() === 0) endDate.setTime(startDate.getTime() + 60 * 60 * 1000);
    setEditing(null);
    setSelectedClientId("");
    setServiceAddress("");
    setStartAt(localDateTime(startDate));
    setEndAt(localDateTime(endDate));
    setError("");
  }

  function onEventClick(info: EventClickArg) {
    const item = schedules.find((schedule) => schedule.id === info.event.id);
    if (!item) return;
    setEditing(item);
    setSelectedClientId(item.clientId);
    setServiceAddress(item.address ?? item.client.address ?? "");
    setStartAt(localDateTime(new Date(item.startAt)));
    setEndAt(localDateTime(new Date(item.endAt)));
    setError("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const formData = new FormData(event.currentTarget);
    const payload = {
      title: String(formData.get("title") || ""),
      description: String(formData.get("description") || ""),
      startAt: new Date(startAt).toISOString(),
      endAt: new Date(endAt).toISOString(),
      status: String(formData.get("status") || "PENDING"),
      clientId: String(formData.get("clientId") || ""),
      address: String(formData.get("address") || "")
    };
    try {
      const response = await fetch(editing ? `/api/schedules/${editing.id}` : "/api/schedules", {
        method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível salvar o agendamento.");
      setEditing(null);
      setStartAt("");
      setEndAt("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível salvar o agendamento.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!editing || !window.confirm("Excluir este agendamento?")) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/schedules/${editing.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível excluir o agendamento.");
      setEditing(null);
      setStartAt("");
      setEndAt("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível excluir o agendamento.");
    } finally {
      setBusy(false);
    }
  }

  async function moveEvent(info: EventDropArg) {
    const item = schedules.find((schedule) => schedule.id === info.event.id);
    if (!item || !info.event.start || !info.event.end) return info.revert();
    const response = await fetch(`/api/schedules/${item.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...item, startAt: info.event.start.toISOString(), endAt: info.event.end.toISOString(), clientId: item.clientId })
    });
    if (!response.ok) { info.revert(); setError("Não foi possível alterar o horário."); return; }
    await load();
  }

  const eventHandlers = { dateClick: (info: DateClickArg) => openNew(info.date), eventClick: onEventClick, eventDrop: moveEvent };

  return <div>
    <div className="schedule-toolbar">
      <label><span className="sr-only">Pesquisar agendamentos</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar serviço, cliente ou endereço" /></label>
      <label><span className="sr-only">Filtrar por situação</span><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="">Todas as situações</option>{(Object.keys(labels) as Status[]).map((key) => <option key={key} value={key}>{labels[key]}</option>)}</select></label>
      <button onClick={() => openNew(new Date())} className="rounded-lg bg-emerald-700 px-4 py-2 font-medium text-white hover:bg-emerald-800">Novo agendamento</button>
    </div>
    {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <div className="schedule-calendar-panel">
      <FullCalendar plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]} initialView="dayGridMonth" locale={ptBrLocale} headerToolbar={{ left: "prev,next today", center: "title", right: "dayGridMonth,timeGridWeek,timeGridDay" }} events={events} eventContent={renderEventContent} eventTimeFormat={{ hour: "2-digit", minute: "2-digit", hour12: false }} height="auto" selectable dayMaxEvents={3} fixedWeekCount={false} selectMirror nowIndicator dateClick={eventHandlers.dateClick} eventClick={eventHandlers.eventClick} editable eventDrop={eventHandlers.eventDrop} select={(info) => openNew(info.start, info.end)} />
    </div>
    {(editing || startAt) && <div className="fixed inset-0 z-[1000] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) { setEditing(null); setStartAt(""); } }}>
      <section role="dialog" aria-modal="true" aria-labelledby="schedule-dialog-title" className="my-auto max-h-[95vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-3"><div><h2 id="schedule-dialog-title" className="text-xl font-bold">{editing ? "Editar agendamento" : "Novo agendamento"}</h2><p className="mt-1 text-sm text-slate-500">Preencha os dados do serviço de limpeza.</p></div><button onClick={() => { setEditing(null); setStartAt(""); }} aria-label="Fechar" className="rounded-md px-2 py-1 text-xl text-slate-500 hover:bg-slate-100">×</button></div>
        {clients.length === 0 ? <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Cadastre um cliente antes de agendar um serviço.</p> : <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-medium sm:col-span-2">Serviço<input name="title" required minLength={2} maxLength={120} defaultValue={editing?.title ?? "Limpeza residencial"} className="mt-1" /></label>
          <label className="text-sm font-medium">Cliente<select name="clientId" required value={selectedClientId} onChange={(event) => { const clientId = event.target.value; setSelectedClientId(clientId); setServiceAddress(clients.find((client) => client.id === clientId)?.address ?? ""); }} className="mt-1"><option value="" disabled>Selecione</option>{clients.map((client) => <option value={client.id} key={client.id}>{client.name}</option>)}</select></label>
          <label className="text-sm font-medium">Situação<select name="status" defaultValue={editing?.status ?? "PENDING"} className="mt-1">{(Object.keys(labels) as Status[]).map((key) => <option key={key} value={key}>{labels[key]}</option>)}</select></label>
          <label className="text-sm font-medium">Início<input type="datetime-local" required value={startAt} onChange={(e) => setStartAt(e.target.value)} className="mt-1" /></label>
          <label className="text-sm font-medium">Fim<input type="datetime-local" required value={endAt} onChange={(e) => setEndAt(e.target.value)} className="mt-1" /></label>
          <label className="text-sm font-medium sm:col-span-2">Endereço do serviço<input name="address" maxLength={300} value={serviceAddress} onChange={(event) => setServiceAddress(event.target.value)} placeholder="O endereço do cliente será preenchido automaticamente" className="mt-1" /></label>
          <label className="text-sm font-medium sm:col-span-2">Observações<textarea name="description" maxLength={2000} defaultValue={editing?.description ?? ""} className="mt-1 min-h-20" /></label>
          {error && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{error}</p>}
          <div className="flex flex-wrap justify-between gap-2 sm:col-span-2"><div>{editing && <button type="button" onClick={() => void remove()} disabled={busy} className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-700 hover:bg-red-50">Excluir</button>}</div><div className="flex gap-2"><button type="button" onClick={() => { setEditing(null); setStartAt(""); }} className="rounded-lg border px-4 py-2">Cancelar</button><button disabled={busy} className="rounded-lg bg-emerald-700 px-4 py-2 font-medium text-white disabled:opacity-50">{busy ? "Salvando…" : "Salvar"}</button></div></div>
        </form>}
      </section>
    </div>}
  </div>;
}
