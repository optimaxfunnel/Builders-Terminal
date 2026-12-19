import { prisma } from "@/lib/db";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { sendResetEmail } from "@/lib/auth-emails";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { forgotSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!rateLimit(`forgot:${clientIp(req)}`, 5, 15 * 60 * 1000)) return fail("Too many requests. Please try again later.", 429);
  const parsed = forgotSchema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  // Always answer the same way so the form can't be used to discover which emails are registered.
  if (user) await sendResetEmail(user);
  return ok({ ok: true, message: "If an account exists for that email, we've sent a password reset link." });
}
