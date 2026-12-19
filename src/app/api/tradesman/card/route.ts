import { apiUser } from "@/lib/auth";
import { billingEnabled, ensureStripeCustomer, stripe } from "@/lib/billing";
import { fail, ok, sameOrigin } from "@/lib/http";
import { appUrl } from "@/lib/mail";

/** Start Stripe's secure "save a card" page. Nothing is charged. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser(["TRADESMAN"]);
  if (!user?.tradesman) return fail("Please log in as a tradesman.", 401);
  if (!billingEnabled()) return fail("Card payments aren't set up yet. Please try again later.", 503);

  const customer = await ensureStripeCustomer(user.tradesman.id, user.tradesman.stripeCustomerId, user);
  const session = await stripe().checkout.sessions.create({
    mode: "setup",
    currency: "gbp",
    customer,
    success_url: appUrl("/tradesman/card?session_id={CHECKOUT_SESSION_ID}"),
    cancel_url: appUrl("/tradesman/card?cancelled=1"),
    metadata: { tradesmanId: user.tradesman.id },
  });
  return ok({ ok: true, url: session.url });
}
