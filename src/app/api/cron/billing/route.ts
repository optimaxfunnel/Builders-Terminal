import crypto from "node:crypto";
import { fail, ok } from "@/lib/http";
import { runBilling } from "@/lib/fees";

/**
 * Weekly billing run. Called by a Railway cron job with the header `x-cron-secret: <CRON_SECRET>`.
 * Admins can also run it from the admin area.
 */
export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET;
  const given = req.headers.get("x-cron-secret") ?? "";
  if (!secret || given.length !== secret.length || !crypto.timingSafeEqual(Buffer.from(given), Buffer.from(secret))) {
    return fail("Forbidden", 403);
  }
  return ok({ ok: true, ...(await runBilling()) });
}
