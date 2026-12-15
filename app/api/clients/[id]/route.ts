import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clientUpdateSchema } from "@/lib/validation";
import { getOrCreateAppUser } from "@/lib/users";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = clientUpdateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Dados inválidos." }, { status: 400 });
  const data = parsed.data;
  if ((typeof data.latitude === "number") !== (typeof data.longitude === "number")) {
    return NextResponse.json({ error: "Informe as duas coordenadas do ponto ou deixe ambas vazias." }, { status: 400 });
  }
  try {
    const user = await getOrCreateAppUser();
    if (!user) return NextResponse.json({ error: "Conta não autorizada." }, { status: 401 });
    const owned = await prisma.client.findFirst({ where: { id, ownerId: user.id }, select: { id: true } });
    if (!owned) return NextResponse.json({ error: "Cliente nÃ£o encontrado." }, { status: 404 });
    const client = await prisma.client.update({ where: { id, ownerId: user.id }, data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.email !== undefined && { email: data.email || null }),
      ...(data.phone !== undefined && { phone: data.phone || null }),
      ...(data.address !== undefined && { address: data.address || null }),
      ...(data.latitude !== undefined && { latitude: typeof data.latitude === "number" ? data.latitude : null }),
      ...(data.longitude !== undefined && { longitude: typeof data.longitude === "number" ? data.longitude : null }),
      ...(data.notes !== undefined && { notes: data.notes || null })
    } });
    return NextResponse.json(client);
  } catch {
    return NextResponse.json({ error: "Cliente não encontrado ou não foi possível atualizar." }, { status: 404 });
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  try {
    const user = await getOrCreateAppUser();
    if (!user) return NextResponse.json({ error: "Conta não autorizada." }, { status: 401 });
    const deleted = await prisma.$transaction(async (transaction) => {
      if (!await transaction.client.findFirst({ where: { id, ownerId: user.id }, select: { id: true } })) return null;
      if (await transaction.sched.count({ where: { clientId: id, ownerId: user.id } })) return false;
      await transaction.client.delete({ where: { id, ownerId: user.id } });
      return true;
    }, { isolationLevel: "Serializable" });
    if (deleted === null) return NextResponse.json({ error: "Cliente não encontrado." }, { status: 404 });
    if (!deleted) {
      return NextResponse.json({ error: "Este cliente possui agendamentos. Remova ou reassocie os agendamentos antes de excluir." }, { status: 409 });
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Não foi possível excluir o cliente." }, { status: 500 });
  }
}
