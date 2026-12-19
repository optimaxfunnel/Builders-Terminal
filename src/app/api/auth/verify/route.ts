import { apiUser } from "@/lib/auth";
import { sendVerifyEmail } from "@/lib/auth-emails";
import { fail, ok, sameOrigin } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

/** Resend the email-confirmation link to the signed-in user. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser();
  if (!user) return fail("Please sign in", 401);
  if (user.emailVerifiedAt) return ok({ ok: true, message: "Your email is already confirmed." });
  if (!rateLimit(`verify:${user.id}`, 3, 60 * 60 * 1000)) return fail("We've already sent a few links. Please check your inbox and spam folder, or try again in an hour.", 429);
  await sendVerifyEmail(user);
  return ok({ ok: true, message: `We've sent a new confirmation link to ${user.email}.` });
}
