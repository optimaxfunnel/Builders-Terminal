import crypto from "node:crypto";
import { prisma } from "@/lib/db";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { appUrl, esc, sendMail } from "@/lib/mail";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { forgotSchema } from "@/lib/validation";

const hashToken = (t: string) => crypto.createHash("sha256").update(t).digest("hex");

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!rateLimit(`forgot:${clientIp(req)}`, 5, 15 * 60 * 1000)) return fail("Too many requests. Please try again later.", 429);
  const parsed = forgotSchema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  // Always answer the same way so the form can't be used to discover which emails are registered.
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    await prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
    });
    await sendMail(
      user.email,
      "Reset your Builders Terminal password",
      `<p>Hi ${esc(user.firstName)},</p><p>We received a request to reset your password. This link works for 60 minutes:</p>
       <p><a href="${appUrl(`/password/reset/${token}`)}">Reset my password</a></p><p>If you didn't ask for this, you can ignore this email.</p>`,
    );
  }
  return ok({ ok: true, message: "If an account exists for that email, we've sent a password reset link." });
}
