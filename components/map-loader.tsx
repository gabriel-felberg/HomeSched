"use client";

import dynamic from "next/dynamic";

const ServiceMap = dynamic(() => import("./map"), {
  ssr: false,
  loading: () => <div className="flex h-80 items-center justify-center rounded-xl bg-slate-100 text-sm text-slate-500">Carregando mapa…</div>
});

export function MapLoader({ clients, enableRoutePlanner = false }: { clients: Array<{ id: string; name: string; address: string | null; latitude: number | null; longitude: number | null }>; enableRoutePlanner?: boolean }) {
  return <ServiceMap clients={clients} enableRoutePlanner={enableRoutePlanner} />;
}
