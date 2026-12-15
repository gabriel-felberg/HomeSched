"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import { CalendarDays, Clock3, LocateFixed, MapPin, Route as RouteIcon } from "lucide-react";
import "leaflet/dist/leaflet.css";
import L, { type LatLngExpression } from "leaflet";

type AddressClient = { id: string; name: string; address: string | null; latitude: number | null; longitude: number | null };
type RouteStop = {
  clientId: string; name: string; address: string | null; latitude: number; longitude: number;
  services: Array<{ title: string; startAt: string }>;
};
type RoutePlan = {
  origin: { latitude: number; longitude: number };
  stops: RouteStop[];
  positions: [number, number][];
  distanceMeters: number;
  durationSeconds: number;
  missingLocationCount: number;
};

const homeSchedMarker = L.divIcon({
  className: "homesched-map-marker",
  html: "<span></span>",
  iconSize: [34, 42],
  iconAnchor: [17, 39],
  popupAnchor: [0, -35]
});

const currentLocationMarker = L.divIcon({
  className: "homesched-origin-marker",
  html: "<span></span>",
  iconSize: [30, 30],
  iconAnchor: [15, 15]
});

function stopMarker(order: number) {
  return L.divIcon({
    className: "homesched-route-marker",
    html: `<span><b>${order}</b></span>`,
    iconSize: [34, 42],
    iconAnchor: [17, 39],
    popupAnchor: [0, -35]
  });
}

function FitLocations({ locations }: { locations: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (locations.length === 1) map.setView(locations[0], 16);
    else if (locations.length > 1) map.fitBounds(locations, { padding: [42, 42], maxZoom: 15 });
  }, [locations, map]);
  return null;
}

function localDateValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function geolocationError(error: GeolocationPositionError) {
  if (error.code === error.PERMISSION_DENIED) return "Permita o acesso à localização do navegador para iniciar a rota.";
  if (error.code === error.POSITION_UNAVAILABLE) return "Sua localização atual não está disponível neste dispositivo.";
  if (error.code === error.TIMEOUT) return "A localização demorou para responder. Tente novamente.";
  return "Não foi possível obter sua localização atual.";
}

function formatClock(date: string) {
  return new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }).format(new Date(date));
}

export default function ServiceMap({ clients, enableRoutePlanner = false }: { clients: AddressClient[]; enableRoutePlanner?: boolean }) {
  const [selectedDate, setSelectedDate] = useState(() => localDateValue(new Date()));
  const [routePlan, setRoutePlan] = useState<RoutePlan | null>(null);
  const [routeError, setRouteError] = useState("");
  const [routeBusy, setRouteBusy] = useState(false);
  const pins = useMemo(() => clients.flatMap((client) =>
    client.latitude !== null && client.longitude !== null && Number.isFinite(client.latitude) && Number.isFinite(client.longitude)
      ? [{ client, point: [client.latitude, client.longitude] as [number, number] }]
      : []
  ), [clients]);
  const withoutPin = clients.length - pins.length;
  const locations = useMemo<[number, number][]>(() => routePlan
    ? [[routePlan.origin.latitude, routePlan.origin.longitude], ...routePlan.stops.map((stop) => [stop.latitude, stop.longitude] as [number, number])]
    : pins.map((pin) => pin.point), [pins, routePlan]);
  const center: LatLngExpression = locations[0] ?? [-14.2, -51.9];

  async function planRoute() {
    if (!selectedDate) return;
    if (!navigator.geolocation) {
      setRouteError("Este navegador não oferece acesso à localização atual.");
      return;
    }
    setRouteBusy(true);
    setRouteError("");
    setRoutePlan(null);
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 15_000, maximumAge: 30_000 });
      });
      const [year, month, day] = selectedDate.split("-").map(Number);
      const from = new Date(year, month - 1, day);
      const to = new Date(year, month - 1, day + 1);
      const response = await fetch("/api/routes/optimal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          origin: { latitude: position.coords.latitude, longitude: position.coords.longitude },
          from: from.toISOString(),
          to: to.toISOString()
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível planejar a rota.");
      setRoutePlan({
        ...data,
        positions: data.geometry.map(([longitude, latitude]: [number, number]) => [latitude, longitude] as [number, number])
      });
    } catch (error) {
      if (typeof error === "object" && error !== null && "code" in error) setRouteError(geolocationError(error as GeolocationPositionError));
      else setRouteError(error instanceof Error ? error.message : "Não foi possível planejar a rota.");
    } finally {
      setRouteBusy(false);
    }
  }

  return <div className="service-map">
    {enableRoutePlanner && <section className="route-planner-card" aria-labelledby="route-planner-title">
      <div className="route-planner-heading">
        <span className="route-planner-icon"><RouteIcon size={20}/></span>
        <div><p className="map-eyebrow">PLANEJAMENTO DO DIA</p><h2 id="route-planner-title">Montar minha rota</h2><p>Organize os atendimentos a partir de onde você está agora.</p></div>
      </div>
      <div className="route-planner-controls">
        <label><span><CalendarDays size={16}/> Data dos serviços</span><input type="date" value={selectedDate} onChange={(event) => { setSelectedDate(event.target.value); setRoutePlan(null); setRouteError(""); }}/></label>
        <button type="button" onClick={() => void planRoute()} disabled={routeBusy || !selectedDate}>
          {routeBusy ? <><span className="route-spinner"/> Calculando rota…</> : <><LocateFixed size={17}/> Usar localização atual</>}
        </button>
      </div>
      <p className="route-privacy-note">Ao calcular, sua localização e as coordenadas dos atendimentos dessa data são enviadas ao serviço OSRM/OpenStreetMap para montar o trajeto.</p>
      {routeError && <p role="alert" className="route-error">{routeError}</p>}
      {routePlan && <div className="route-result">
        <div className="route-result-stats">
          <div><RouteIcon size={17}/><strong>{new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(routePlan.distanceMeters / 1000)} km</strong><span>estimados</span></div>
          <div><Clock3 size={17}/><strong>{Math.max(1, Math.round(routePlan.durationSeconds / 60))} min</strong><span>ao volante</span></div>
          <div><MapPin size={17}/><strong>{routePlan.stops.length}</strong><span>paradas</span></div>
        </div>
        <ol className="route-stop-list">
          {routePlan.stops.map((stop, index) => <li key={stop.clientId}>
            <span className="route-stop-number">{index + 1}</span>
            <div><strong>{stop.name}</strong><p>{stop.services.map((service) => `${formatClock(service.startAt)} · ${service.title}`).join("  /  ")}</p>{stop.address && <small>{stop.address}</small>}</div>
          </li>)}
        </ol>
        <p className="route-schedule-note">A sequência considera o deslocamento pelas ruas; confira os horários dos serviços e ajuste os compromissos se necessário.</p>
        {routePlan.missingLocationCount > 0 && <p className="route-missing-note">{routePlan.missingLocationCount} agendamento(s) ficaram fora da rota porque o cliente não tem um ponto marcado.</p>}
      </div>}
    </section>}

    <div className="map-summary-row">
      <div className="map-summary-card"><span className="map-summary-icon">{pins.length}</span><div><strong>{pins.length} ponto(s) no mapa</strong><p>de {clients.length} cliente(s) incluído(s)</p></div></div>
      {withoutPin > 0 && <div className="map-summary-action"><p>{withoutPin} cliente(s) ainda precisam de um ponto exato.</p><Link href="/painel/clientes" className="map-mark-link">Marcar localização <span aria-hidden="true">→</span></Link></div>}
    </div>
    <div className="map-canvas-frame">
      <MapContainer center={center} zoom={locations.length ? 13 : 4} scrollWheelZoom className="service-map-canvas">
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <FitLocations locations={locations} />
        {routePlan ? <>
          <Polyline positions={routePlan.positions} pathOptions={{ color: "#087b72", weight: 5, opacity: 0.88, lineCap: "round", lineJoin: "round" }}/>
          <Marker position={[routePlan.origin.latitude, routePlan.origin.longitude]} icon={currentLocationMarker}><Popup><div className="map-popup"><strong>Você está aqui</strong><span>Ponto inicial desta rota</span></div></Popup></Marker>
          {routePlan.stops.map((stop, index) => <Marker key={stop.clientId} position={[stop.latitude, stop.longitude]} icon={stopMarker(index + 1)}><Popup><div className="map-popup"><strong>{index + 1}. {stop.name}</strong><span>{stop.address || "Endereço não informado"}</span><small>{stop.services.map((service) => `${formatClock(service.startAt)} · ${service.title}`).join(" / ")}</small></div></Popup></Marker>)}
        </> : pins.map(({ client, point }) => <Marker key={client.id} position={point} icon={homeSchedMarker}><Popup><div className="map-popup"><strong>{client.name}</strong><span>{client.address || "Endereço não informado"}</span><small>Ponto escolhido no cadastro</small></div></Popup></Marker>)}
      </MapContainer>
    </div>
    <p className="map-help"><span aria-hidden="true">ⓘ</span> Os marcadores usam o ponto salvo no cadastro. Para corrigir um local, abra <strong>Clientes → Editar → Marcar localização</strong> e ajuste o pino no mapa.</p>
  </div>;
}
