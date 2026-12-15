"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { cityFallbackQuery, citySearchQuery } from "@/lib/geocoding";

type Point = [number, number];
const LocationPickerMap = dynamic(() => import("./location-picker-map"), { ssr: false, loading: () => <div className="flex h-80 items-center justify-center bg-slate-100 text-sm text-slate-600">Carregando mapa…</div> });

export function LocationPicker({ address, latitude, longitude }: { address: string; latitude: number | null; longitude: number | null }) {
  const initialPoint = useMemo<Point | null>(() => latitude !== null && longitude !== null ? [latitude, longitude] : null, [latitude, longitude]);
  const initialCity = useMemo(() => cityFallbackQuery(address)?.replace(/, Brasil$/i, "") ?? "", [address]);
  const [point, setPoint] = useState<Point | null>(initialPoint);
  const [center, setCenter] = useState<Point>(initialPoint ?? [-14.2, -51.9]);
  const [city, setCity] = useState(initialCity);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const suggestion = cityFallbackQuery(address)?.replace(/, Brasil$/i, "");
    if (suggestion) setCity(suggestion);
  }, [address]);

  async function goToCity() {
    const query = citySearchQuery(city);
    if (!query) {
      setMessage("Informe somente a cidade e a UF, por exemplo: Guarapari - ES.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const url = new URL("https://nominatim.openstreetmap.org/search");
      url.search = new URLSearchParams({ q: query, format: "jsonv2", limit: "1", countrycodes: "br" }).toString();
      const response = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(12000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = (await response.json()) as Array<{ lat: string; lon: string }>;
      if (!result[0]) throw new Error("Cidade não encontrada. Você também pode aproximar o mapa manualmente.");
      const next: Point = [Number(result[0].lat), Number(result[0].lon)];
      if (!next.every(Number.isFinite)) throw new Error("Não foi possível localizar essa cidade.");
      setCenter(next);
      setPoint(null);
      setMessage("Mapa centralizado. Aproxime até o local e clique para marcar o ponto do cliente.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Não foi possível localizar a cidade.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="md:col-span-2">
    <input type="hidden" name="latitude" value={point?.[0] ?? ""} />
    <input type="hidden" name="longitude" value={point?.[1] ?? ""} />
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" onClick={() => setOpen((value) => !value)} className="rounded-lg border border-emerald-700 px-4 py-2 font-medium text-emerald-800 hover:bg-emerald-50">{open ? "Fechar mapa de localização" : point ? "Ajustar ponto no mapa" : "Marcar localização no mapa"}</button>
      <span className="text-sm text-slate-600">{point ? "Ponto selecionado — clique no mapa ou arraste o marcador para ajustar." : "Opcional: marque o imóvel para garantir que apareça no mapa."}</span>
    </div>
    {open && <div className="mt-3 rounded-lg border border-slate-200 p-3">
      <div className="mb-3 flex flex-wrap items-end gap-2">
        <label className="min-w-56 flex-1 text-sm font-medium">Cidade e UF<input value={city} onChange={(event) => setCity(event.target.value)} placeholder="Ex.: Guarapari, ES" maxLength={100} className="mt-1" /></label>
        <button type="button" onClick={() => void goToCity()} disabled={busy} className="rounded-lg border px-4 py-2 disabled:opacity-50">{busy ? "Buscando…" : "Centralizar cidade"}</button>
      </div>
      {message && <p role="status" className="mb-3 text-sm text-slate-600">{message}</p>}
      <div className="h-80 overflow-hidden rounded-lg border border-slate-200 sm:h-[28rem]">
        <LocationPickerMap center={center} point={point} onChoose={setPoint} />
      </div>
      <p className="mt-2 text-xs text-slate-500">A busca envia somente a cidade/UF informada. O ponto escolhido é salvo no cadastro do cliente e não depende de o serviço reconhecer a rua.</p>
      {point && <p className="mt-1 text-xs text-slate-600">Coordenadas selecionadas: {point[0].toFixed(6)}, {point[1].toFixed(6)}</p>}
    </div>}
  </div>;
}
