import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { homeFor, startSession } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

const MAX_FAILS = 10;
const LOCK_MINUTES = 15;

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!rateLimit(`login:${clientIp(req)}`, 20, 15 * 60 * 1000)) {
    return fail("Too many login attempts. Please wait 15 minutes and try again.", 429);
  }
  const parsed = loginSchema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (user?.lockedUntil && user.lockedUntil > new Date()) {
    return fail(`This account is locked after too many attempts. Try again in ${LOCK_MINUTES} minutes, or use "Email me a sign-in link".`, 423);
  }
  if (user && !user.passwordHash) {
    return fail('You haven\'t set a password yet. Use "Email me a sign-in link" below, or "Forgot your password?" to set one.', 401);
  }
  const valid = user?.passwordHash ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !valid) {
    if (user) {
      const fails = user.failedLogins + 1;
      await prisma.user.update({
        where: { id: user.id },
        data: fails >= MAX_FAILS ? { failedLogins: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) } : { failedLogins: fails },
      });
    }
    return fail("Incorrect email or password.", 401);
  }

  if (user.failedLogins || user.lockedUntil) {
    await prisma.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null } });
  }
  await startSession(user);
  return ok({ ok: true, redirect: homeFor(user.role) });
}
