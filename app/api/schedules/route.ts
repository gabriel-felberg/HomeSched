import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { schedSchema } from "@/lib/validation";
import { getOrCreateAppUser } from "@/lib/users";

export async function GET(request: Request) {
  try {
    const user = await getOrCreateAppUser();
    if (!user) return NextResponse.json({ error: "Conta não autorizada." }, { status: 401 });
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim();
    const status = searchParams.get("status");
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const validStatuses = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];
    if (status && !validStatuses.includes(status)) return NextResponse.json({ error: "Situação inválida." }, { status: 400 });
    const fromDate = from ? new Date(from) : null;
    const toDate = to ? new Date(to) : null;
    if ((fromDate && Number.isNaN(fromDate.getTime())) || (toDate && Number.isNaN(toDate.getTime()))) {
      return NextResponse.json({ error: "Período inválido." }, { status: 400 });
    }
    if (fromDate && toDate && fromDate > toDate) return NextResponse.json({ error: "A data inicial deve vir antes da data final." }, { status: 400 });
    const schedules = await prisma.sched.findMany({
      where: {
        ownerId: user.id,
        ...(status && { status }),
        ...(fromDate || toDate ? { startAt: { ...(fromDate && { gte: fromDate }), ...(toDate && { lte: toDate }) } } : {}),
        ...(q ? { OR: [
          { title: { contains: q, mode: "insensitive" } },
          { client: { name: { contains: q, mode: "insensitive" } } },
          { address: { contains: q, mode: "insensitive" } }
        ] } : {})
      },
      select: {
        id: true, title: true, description: true, startAt: true, endAt: true,
        status: true, address: true, clientId: true,
        client: { select: { id: true, name: true, address: true } }
      },
      orderBy: { startAt: "asc" }
    });
    return NextResponse.json(schedules);
  } catch {
    return NextResponse.json({ error: "Não foi possível consultar os agendamentos." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = schedSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dados inválidos." }, { status: 400 });
    const data = parsed.data;
    const user = await getOrCreateAppUser();
    if (!user) return NextResponse.json({ error: "Conta não autorizada." }, { status: 401 });
    const client = await prisma.client.findFirst({ where: { id: data.clientId, ownerId: user.id } });
    if (!client) return NextResponse.json({ error: "Cliente não encontrado." }, { status: 404 });
    const schedule = await prisma.sched.create({
      data: {
        title: data.title, description: data.description || null,
        startAt: new Date(data.startAt), endAt: new Date(data.endAt),
        status: data.status, address: data.address || client.address,
        clientId: data.clientId, userId: user.id, ownerId: user.id
      }, include: { client: true }
    });
    return NextResponse.json(schedule, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Não foi possível criar o agendamento." }, { status: 500 });
  }
}
