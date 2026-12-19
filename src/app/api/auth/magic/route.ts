import { prisma } from "@/lib/db";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { sendMagicLinkEmail } from "@/lib/auth-emails";
import { homeFor, startSession } from "@/lib/auth";
import { consumeToken } from "@/lib/tokens";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { magicLinkSchema } from "@/lib/validation";
import { z } from "zod";

/** Request a sign-in link by email. Answers the same way whether or not the email is registered. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!rateLimit(`magic:${clientIp(req)}`, 5, 15 * 60 * 1000)) return fail("Too many requests. Please try again later.", 429);
  const parsed = magicLinkSchema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (user) await sendMagicLinkEmail(user);
  return ok({ ok: true, message: "If an account exists for that email, we've sent a sign-in link. It works for 15 minutes." });
}

/** Use a sign-in link. A button press (not just opening the link) is required, so email link scanners can't use it up. */
export async function PUT(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const parsed = z.object({ token: z.string().min(10).max(200) }).safeParse(await readJson(req));
  if (!parsed.success) return fail("Invalid link", 400);
  const rec = await consumeToken(parsed.data.token, ["MAGIC_LOGIN"]);
  if (!rec) return fail("This sign-in link is invalid, expired or already used. Please request a new one.", 400);
  const user = await prisma.user.update({
    where: { id: rec.userId },
    data: { emailVerifiedAt: rec.user.emailVerifiedAt ?? new Date(), failedLogins: 0, lockedUntil: null },
  });
  await startSession(user);
  return ok({ ok: true, redirect: homeFor(user.role) });
}
