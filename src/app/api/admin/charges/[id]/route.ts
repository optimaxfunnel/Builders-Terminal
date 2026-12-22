import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { appUrl, esc, sendMail } from "@/lib/mail";
import { money } from "@/lib/market";

/**
 * Admin refunds a lead fee. Like MyBuilder, refunds are given as account credit, which is used
 * against future lead fees. A fee that hasn't been invoiced yet is simply cancelled.
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!(await apiUser(["ADMIN"]))) return fail("Forbidden", 403);
  const parsed = z.object({ reason: z.string().trim().min(3, "Give a reason").max(200) }).safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const { id } = await params;
  const c = await prisma.leadCharge.findUnique({ where: { id }, include: { tradesman: { include: { user: true } }, lead: { include: { job: true } } } });
  if (!c) return fail("Not found", 404);
  if (c.status === "CREDITED") return fail("Already refunded.", 409);

  await prisma.$transaction([
    prisma.leadCharge.update({ where: { id }, data: { status: "CREDITED" } }),
    // Unbilled fees are cancelled outright; billed ones become credit for future fees.
    ...(c.status === "PENDING"
      ? []
      : [prisma.creditEntry.create({ data: { tradesmanId: c.tradesmanId, amountPence: c.amountPence, reason: `Refund: ${c.lead.job.reference}. ${parsed.data.reason}` } })]),
  ]);
  await sendMail(
    c.tradesman.user,
    "Lead fee refunded",
    `<p>Hi ${esc(c.tradesman.user.firstName)},</p><p>We've refunded the ${money(c.amountPence)} lead fee for <strong>${esc(c.lead.job.title)}</strong>${c.status === "PENDING" ? " before it was billed" : " as account credit, which will be used on your next lead fees"}.</p><p>Reason: ${esc(parsed.data.reason)}</p><p><a href="${appUrl("/tradesman/fees")}">View your lead fees</a></p>`,
  );
  return ok();
}
