import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { homeFor, startSession } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { consumeToken } from "@/lib/tokens";
import { resetSchema } from "@/lib/validation";

// Used by both "reset my password" and "set my password" (new accounts) links.
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const parsed = resetSchema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const rec = await consumeToken(parsed.data.token, ["RESET_PASSWORD", "SET_PASSWORD"]);
  if (!rec) return fail("This link is invalid or has expired. Please request a new one.", 400);

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  // Opening the emailed link proves they own the address. A password reset also signs out every other device.
  const user = await prisma.user.update({
    where: { id: rec.userId },
    data: {
      passwordHash,
      emailVerifiedAt: rec.user.emailVerifiedAt ?? new Date(),
      failedLogins: 0,
      lockedUntil: null,
      ...(rec.purpose === "RESET_PASSWORD" ? { sessionVersion: { increment: 1 } } : {}),
    },
  });
  await startSession(user);
  return ok({ ok: true, redirect: homeFor(user.role) });
}
