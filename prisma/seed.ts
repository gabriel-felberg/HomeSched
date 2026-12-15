import { PrismaClient } from "../generated/prisma";

const prisma = new PrismaClient();

async function main() {
  if (process.env.NODE_ENV === "production" || process.env.ALLOW_DEMO_SEED !== "1") {
    throw new Error("Seed de demonstração bloqueado. Em ambiente local, defina ALLOW_DEMO_SEED=1 explicitamente.");
  }
  const user = await prisma.user.upsert({
    where: { email: "admin@homesched.local" },
    update: {},
    create: { name: "Administrador", email: "admin@homesched.local" }
  });

  const client = await prisma.client.upsert({
    where: { id: "cliente-demonstracao" },
    update: {},
    create: {
      id: "cliente-demonstracao",
      name: "Cliente de demonstração",
      email: "cliente@example.com",
      phone: "(27) 99999-0000",
      address: "Guarapari, ES",
      ownerId: user.id
    }
  });

  await prisma.sched.upsert({
    where: { id: "agendamento-demonstracao" },
    update: {},
    create: {
      id: "agendamento-demonstracao",
      title: "Limpeza residencial",
      description: "Agendamento inicial de demonstração",
      startAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      endAt: new Date(Date.now() + 26 * 60 * 60 * 1000),
      clientId: client.id,
      userId: user.id,
      ownerId: user.id,
      address: client.address
    }
  });
}
main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Falha ao executar seed.");
  process.exitCode = 1;
}).finally(async () => prisma.$disconnect());
