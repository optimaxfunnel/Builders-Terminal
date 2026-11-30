import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { homeFor, startSession } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!rateLimit(`login:${clientIp(req)}`, 10, 15 * 60 * 1000)) {
    return fail("Too many login attempts. Please wait 15 minutes and try again.", 429);
  }
  const parsed = loginSchema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const { email, password, userType } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  const valid = user?.passwordHash ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !valid) return fail("Incorrect email or password.", 401);

  // Admins can sign in from either tab; customers and tradesmen must pick the right one.
  if (user.role !== "ADMIN" && user.role !== userType) {
    return fail(
      user.role === "TRADESMAN"
        ? "This is a tradesman account. Choose \"Tradesman\" as the user type."
        : "This is a customer account. Choose \"User\" as the user type.",
      401,
    );
  }
  await startSession(user);
  return ok({ ok: true, redirect: homeFor(user.role) });
}
