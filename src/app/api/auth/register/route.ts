import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { startSession } from "@/lib/auth";
import { sendVerifyEmail } from "@/lib/auth-emails";
import { syncContact } from "@/lib/ghl";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { appUrl, esc, sendMail } from "@/lib/mail";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!rateLimit(`register:${clientIp(req)}`, 10, 60 * 60 * 1000)) return fail("Too many sign-ups. Please try again later.", 429);
  const parsed = registerSchema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const { firstName, lastName, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing?.passwordHash) return fail("An account with this email already exists.", 409, { email: "Email already exists. Try logging in." });
  if (existing && existing.role !== "CUSTOMER") return fail("Email already exists.", 409, { email: "Email already exists." });

  const passwordHash = await bcrypt.hash(password, 10);
  // A customer created by posting a job (no password yet) claims their account here, keeping their jobs.
  const user = existing
    ? await prisma.user.update({ where: { id: existing.id }, data: { firstName, lastName, passwordHash } })
    : await prisma.user.create({ data: { role: "CUSTOMER", firstName, lastName, email, passwordHash } });

  await startSession(user);
  await syncContact(user, { addTags: ["app sign up"] });
  await sendMail(
    user,
    "Welcome to Builders Terminal",
    `<p>Hi ${esc(firstName)},</p><p>Your account is ready. Post a job for free and we'll let local tradesmen know.</p><p><a href="${appUrl("/dashboard")}">Go to My Jobs</a></p>`,
  );
  if (!user.emailVerifiedAt) await sendVerifyEmail(user);
  return ok({ ok: true, redirect: "/dashboard" }, 201);
}
