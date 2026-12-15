import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clientSchema } from "@/lib/validation";
import { getOrCreateAppUser } from "@/lib/users";

export async function GET(request: Request) {
  try {
    const user = await getOrCreateAppUser();
    if (!user) return NextResponse.json({ error: "Conta não autorizada." }, { status: 401 });
    const query = new URL(request.url).searchParams.get("q")?.trim();
    const clients = await prisma.client.findMany({
      where: { ownerId: user.id, ...(query ? { OR: [
        { name: { contains: query, mode: "insensitive" } },
        { email: { contains: query, mode: "insensitive" } },
        { phone: { contains: query } },
        { address: { contains: query, mode: "insensitive" } }
      ] } : {}) },
      orderBy: { name: "asc" },
      select: {
        id: true, name: true, email: true, phone: true, address: true,
        latitude: true, longitude: true, notes: true,
        _count: { select: { schedules: true } }
      }
    });
    return NextResponse.json(clients);
  } catch {
    return NextResponse.json({ error: "Não foi possível consultar os clientes." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = clientSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dados inválidos." }, { status: 400 });
  try {
    const data = parsed.data;
    if ((typeof data.latitude === "number") !== (typeof data.longitude === "number")) {
      return NextResponse.json({ error: "Informe as duas coordenadas do ponto ou deixe ambas vazias." }, { status: 400 });
    }
    const user = await getOrCreateAppUser();
    if (!user) return NextResponse.json({ error: "Conta não autorizada." }, { status: 401 });
    const client = await prisma.client.create({ data: {
      name: data.name, email: data.email || null, phone: data.phone || null,
      address: data.address || null, notes: data.notes || null, ownerId: user.id,
      latitude: typeof data.latitude === "number" ? data.latitude : null,
      longitude: typeof data.longitude === "number" ? data.longitude : null
    } });
    return NextResponse.json(client, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Não foi possível cadastrar o cliente." }, { status: 500 });
  }
}
