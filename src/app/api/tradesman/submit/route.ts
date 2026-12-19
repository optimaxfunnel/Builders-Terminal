import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { setTradeApplicationStage, syncContact } from "@/lib/ghl";
import { fail, ok, sameOrigin } from "@/lib/http";
import { appUrl, esc, sendMail } from "@/lib/mail";
import { cardRequired, checklist } from "@/lib/tradesman";

/** Tradesman submits their completed application for admin review. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser(["TRADESMAN"]);
  if (!user?.tradesman) return fail("Please log in as a tradesman.", 401);
  const t = await prisma.tradesmanProfile.findUniqueOrThrow({
    where: { id: user.tradesman.id },
    include: { documents: true, categories: { include: { category: true } } },
  });
  if (t.status !== "INCOMPLETE" && t.status !== "NEEDS_CHANGES") return fail("Your application has already been submitted.", 409);
  const missing = checklist(t, { cardRequired: cardRequired() }).filter((i) => !i.done);
  if (missing.length) return fail(`Please finish: ${missing.map((m) => m.label).join("; ")}.`, 422);

  await prisma.tradesmanProfile.update({
    where: { id: t.id },
    data: { status: "PENDING_REVIEW", submittedAt: new Date(), onboardingStep: 6 },
  });

  const contactId = await syncContact(user, { addTags: ["tradesman - applied"], removeTags: ["tradesman - incomplete", "tradesman - changes needed"] });
  await setTradeApplicationStage(contactId, `${user.firstName} ${user.lastName}${t.tradingName ? ` (${t.tradingName})` : ""}`, "NEW");
  if (process.env.ADMIN_NOTIFY_EMAIL) {
    await sendMail(
      process.env.ADMIN_NOTIFY_EMAIL,
      `Tradesman application to review: ${user.firstName} ${user.lastName}`,
      `<p>${esc(user.firstName)} ${esc(user.lastName)} (${esc(user.email)}, ${esc(t.postcode ?? "")}) has submitted their application.</p>
       <p><a href="${appUrl(`/admin/tradesmen/${t.id}`)}">Review it in the admin area</a></p>`,
    );
  }
  return ok({ ok: true });
}
