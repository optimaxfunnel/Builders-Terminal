import { prisma } from "@/lib/db";
import { fail, ok } from "@/lib/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";

// Live "Email already exists" check for the tradesman sign-up wizard (same as the original).
export async function GET(req: Request) {
  if (!rateLimit(`exists:${clientIp(req)}`, 30, 60 * 1000)) return fail("Slow down", 429);
  const email = new URL(req.url).searchParams.get("email")?.trim().toLowerCase();
  if (!email) return ok({ exists: false });
  const user = await prisma.user.findUnique({ where: { email }, select: { passwordHash: true, role: true } });
  // Guest customers have no password yet, so they don't block a tradesman sign-up check either way.
  return ok({ exists: Boolean(user && (user.passwordHash || user.role !== "CUSTOMER")) });
}
