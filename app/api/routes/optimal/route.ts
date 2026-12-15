import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getOrCreateAppUser } from "@/lib/users";

const requestSchema = z.object({
  origin: z.object({
    latitude: z.number().finite().min(-90).max(90),
    longitude: z.number().finite().min(-180).max(180)
  }),
  from: z.string().datetime({ offset: true }),
  to: z.string().datetime({ offset: true })
}).refine((value) => new Date(value.to) > new Date(value.from), {
  message: "O período informado é inválido."
});

type RoutingWaypoint = { waypoint_index: number };
type RoutingResponse = {
  code?: string;
  message?: string;
  trips?: Array<{ distance: number; duration: number; geometry?: { coordinates?: [number, number][] } }>;
  waypoints?: RoutingWaypoint[];
};

export async function POST(request: Request) {
  try {
    const user = await getOrCreateAppUser();
    if (!user) return NextResponse.json({ error: "Entre na sua conta para planejar uma rota." }, { status: 401 });

    const body = await request.json().catch(() => null);
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dados da rota inválidos." }, { status: 400 });

    const from = new Date(parsed.data.from);
    const to = new Date(parsed.data.to);
    const schedules = await prisma.sched.findMany({
      where: {
        ownerId: user.id,
        startAt: { gte: from, lt: to },
        status: { notIn: ["COMPLETED", "CANCELLED"] },
        client: { ownerId: user.id }
      },
      select: {
        id: true, title: true, startAt: true,
        client: { select: { id: true, name: true, address: true, latitude: true, longitude: true } }
      },
      orderBy: { startAt: "asc" }
    });

    const byClient = new Map<string, {
      clientId: string; name: string; address: string | null; latitude: number; longitude: number;
      services: Array<{ title: string; startAt: string }>;
    }>();
    let missingLocationCount = 0;
    for (const schedule of schedules) {
      const client = schedule.client;
      if (client.latitude === null || client.longitude === null) {
        missingLocationCount += 1;
        continue;
      }
      const existing = byClient.get(client.id) ?? {
        clientId: client.id, name: client.name, address: client.address,
        latitude: client.latitude, longitude: client.longitude, services: []
      };
      existing.services.push({ title: schedule.title, startAt: schedule.startAt.toISOString() });
      byClient.set(client.id, existing);
    }

    const stops = [...byClient.values()];
    if (!stops.length) {
      return NextResponse.json({ error: schedules.length
        ? "Os agendamentos desse dia ainda não têm clientes com localização marcada no mapa."
        : "Não há serviços pendentes ou confirmados para essa data." }, { status: 422 });
    }
    if (stops.length > 20) {
      return NextResponse.json({ error: "Esta rota tem mais de 20 locais. Divida os atendimentos em duas datas para calcular o trajeto." }, { status: 422 });
    }

    const { origin } = parsed.data;
    const coordinates = [
      `${origin.longitude},${origin.latitude}`,
      ...stops.map((stop) => `${stop.longitude},${stop.latitude}`)
    ].join(";");
    const baseUrl = (process.env.OSRM_ROUTING_URL || "https://router.project-osrm.org").replace(/\/$/, "");
    const url = new URL(`${baseUrl}/trip/v1/driving/${coordinates}`);
    url.searchParams.set("roundtrip", "false");
    url.searchParams.set("source", "first");
    url.searchParams.set("destination", "last");
    url.searchParams.set("geometries", "geojson");
    url.searchParams.set("overview", "full");
    url.searchParams.set("steps", "false");

    let routingResponse: Response;
    try {
      routingResponse = await fetch(url, { signal: AbortSignal.timeout(20_000), cache: "no-store" });
    } catch {
      return NextResponse.json({ error: "O serviço de rotas está indisponível no momento. Tente novamente mais tarde." }, { status: 502 });
    }
    if (!routingResponse.ok) return NextResponse.json({ error: "Não foi possível calcular o trajeto viário." }, { status: 502 });

    const routing = await routingResponse.json() as RoutingResponse;
    const trip = routing.trips?.[0];
    if (routing.code !== "Ok" || !trip?.geometry?.coordinates || !routing.waypoints || routing.trips?.length !== 1) {
      return NextResponse.json({ error: "Não foi possível ligar todos os pontos por ruas. Confira as localizações dos clientes." }, { status: 422 });
    }

    const orderedStops = routing.waypoints
      .map((waypoint, inputIndex) => ({ waypoint, inputIndex }))
      .filter(({ inputIndex }) => inputIndex > 0)
      .sort((a, b) => a.waypoint.waypoint_index - b.waypoint.waypoint_index)
      .map(({ inputIndex }) => stops[inputIndex - 1])
      .filter((stop): stop is NonNullable<typeof stop> => Boolean(stop));

    return NextResponse.json({
      origin,
      stops: orderedStops,
      geometry: trip.geometry.coordinates,
      distanceMeters: trip.distance,
      durationSeconds: trip.duration,
      missingLocationCount
    });
  } catch {
    return NextResponse.json({ error: "Não foi possível montar a rota. Tente novamente." }, { status: 500 });
  }
}
