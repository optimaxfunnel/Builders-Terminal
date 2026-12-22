// Applies database migrations on startup (Railway). Safe to run on every deploy.
// Databases created before migrations existed (with `prisma db push`) already have the Phase 1
// tables, so the first migration is marked as applied instead of being run again.
import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const [{ exists: hasUsers }] = await prisma.$queryRaw`SELECT to_regclass('public."User"') IS NOT NULL AS exists`;
const [{ exists: hasHistory }] = await prisma.$queryRaw`SELECT to_regclass('public."_prisma_migrations"') IS NOT NULL AS exists`;
await prisma.$disconnect();

const run = (cmd) => execSync(cmd, { stdio: "inherit" });
if (hasUsers && !hasHistory) {
  console.log("[migrate] Existing database without migration history: marking 0001_phase1 as applied.");
  run("npx prisma migrate resolve --applied 0001_phase1");
}
run("npx prisma migrate deploy");
