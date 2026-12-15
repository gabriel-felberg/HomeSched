import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { schedSchema } from "@/lib/validation";
import { getOrCreateAppUser } from "@/lib/users";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = schedSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dados inválidos." }, { status: 400 });
  const data = parsed.data;
  try {
    const user = await getOrCreateAppUser();
    if (!user) return NextResponse.json({ error: "Conta não autorizada." }, { status: 401 });
    const [client, ownedSchedule] = await Promise.all([
      prisma.client.findFirst({ where: { id: data.clientId, ownerId: user.id } }),
      prisma.sched.findFirst({ where: { id, ownerId: user.id }, select: { id: true } })
    ]);
    if (!client) return NextResponse.json({ error: "Cliente não encontrado." }, { status: 404 });
    if (!ownedSchedule) return NextResponse.json({ error: "Agendamento não encontrado." }, { status: 404 });
    const schedule = await prisma.sched.update({ where: { id, ownerId: user.id }, data: {
      title: data.title, description: data.description || null,
      startAt: new Date(data.startAt), endAt: new Date(data.endAt), status: data.status,
      address: data.address || client.address, clientId: data.clientId
    }, include: { client: true } });
    return NextResponse.json(schedule);
  } catch {
    return NextResponse.json({ error: "Agendamento não encontrado ou não foi possível atualizar." }, { status: 404 });
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  try {
    const user = await getOrCreateAppUser();
    if (!user) return NextResponse.json({ error: "Conta não autorizada." }, { status: 401 });
    const deleted = await prisma.sched.deleteMany({ where: { id, ownerId: user.id } });
    if (!deleted.count) return NextResponse.json({ error: "Agendamento não encontrado." }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Agendamento não encontrado ou não foi possível excluir." }, { status: 404 });
  }
}
