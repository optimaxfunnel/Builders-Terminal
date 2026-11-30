import { apiUser } from "@/lib/auth";
import { billingEnabled, stripe } from "@/lib/billing";
import { fail, ok, sameOrigin } from "@/lib/http";
import { appUrl } from "@/lib/mail";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!billingEnabled()) return fail("Online payments are not configured yet.", 503);
  const user = await apiUser(["TRADESMAN"]);
  if (!user?.tradesman?.stripeCustomerId) return fail("No billing account found.", 404);
  const s = await stripe().billingPortal.sessions.create({
    customer: user.tradesman.stripeCustomerId,
    return_url: appUrl("/tradesman/billing"),
  });
  return ok({ ok: true, redirect: s.url });
}
