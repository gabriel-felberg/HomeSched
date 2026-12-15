/* eslint @typescript-eslint/no-require-imports: off */
require("@next/env").loadEnvConfig(process.cwd());

const fs = require("node:fs/promises");
const path = require("node:path");
const { PrismaClient } = require("../generated/prisma");

const prisma = new PrismaClient();

async function main() {
  const backup = {
    createdAt: new Date().toISOString(),
    users: await prisma.user.findMany(),
    clients: await prisma.client.findMany(),
    schedules: await prisma.sched.findMany()
  };
  const directory = path.join(process.cwd(), ".local-backups");
  await fs.mkdir(directory, { recursive: true });
  const filename = process.argv[2] || "homesched-pre-tenancy-2026-12-14.json";
  if (path.basename(filename) !== filename || !filename.endsWith(".json")) throw new Error("Backup filename must be a local .json file name.");
  const file = path.join(directory, filename);
  await fs.writeFile(file, JSON.stringify(backup, null, 2), { flag: "wx", mode: 0o600 });
  console.log(JSON.stringify({ backupCreated: true, users: backup.users.length, clients: backup.clients.length, schedules: backup.schedules.length }));
}

main()
  .catch((error) => {
    console.error(`Database backup failed: ${error.code || "unknown"}`);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
