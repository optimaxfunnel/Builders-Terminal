import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { prisma } from "@/lib/db";
import { homeFor, startSession } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { resetSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const parsed = resetSchema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const tokenHash = crypto.createHash("sha256").update(parsed.data.token).digest("hex");
  const rec = await prisma.passwordResetToken.findUnique({ where: { tokenHash }, include: { user: true } });
  if (!rec || rec.usedAt || rec.expiresAt < new Date()) {
    return fail("This reset link is invalid or has expired. Please request a new one.", 400);
  }
  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  await prisma.$transaction([
    prisma.user.update({ where: { id: rec.userId }, data: { passwordHash } }),
    prisma.passwordResetToken.update({ where: { id: rec.id }, data: { usedAt: new Date() } }),
    prisma.passwordResetToken.deleteMany({ where: { userId: rec.userId, usedAt: null, id: { not: rec.id } } }),
  ]);
  await startSession(rec.user);
  return ok({ ok: true, redirect: homeFor(rec.user.role) });
}
