/* eslint @typescript-eslint/no-require-imports: off */
require("@next/env").loadEnvConfig(process.cwd());

const { PrismaClient } = require("../generated/prisma");
const prisma = new PrismaClient();

async function main() {
  const [users, clients, schedules, ownedClients, unassignedClients, ownedSchedules, unassignedSchedules, mappedClients] = await Promise.all([
    prisma.user.count(),
    prisma.client.count(),
    prisma.sched.count(),
    prisma.client.count({ where: { ownerId: { not: null } } }),
    prisma.client.count({ where: { ownerId: null } }),
    prisma.sched.count({ where: { ownerId: { not: null } } }),
    prisma.sched.count({ where: { ownerId: null } }),
    prisma.client.count({ where: { latitude: { not: null }, longitude: { not: null } } })
  ]);
  console.log(JSON.stringify({ users, clients, schedules, ownedClients, unassignedClients, ownedSchedules, unassignedSchedules, mappedClients }));
}

main()
  .catch((error) => {
    console.error(`Database count check failed: ${error.code || "unknown"}`);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
