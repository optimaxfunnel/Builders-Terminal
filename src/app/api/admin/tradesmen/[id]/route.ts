import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { setTradeApplicationStage, syncContact } from "@/lib/ghl";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { appUrl, esc, sendMail } from "@/lib/mail";
import { needsElectrical, needsGasSafe } from "@/lib/tradesman";
import { matchOpenJobsFor } from "@/lib/jobs";

const schema = z.object({
  action: z.enum(["APPROVE", "CHANGES", "REJECT", "SUSPEND", "REACTIVATE"]),
  note: z.string().trim().max(1000).optional(),
});

const ALL_TAGS = ["tradesman - incomplete", "tradesman - applied", "tradesman - changes needed", "tradesman - approved", "tradesman - rejected", "tradesman - suspended"];

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!(await apiUser(["ADMIN"]))) return fail("Forbidden", 403);
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const { action, note } = parsed.data;
  const { id } = await params;
  const t = await prisma.tradesmanProfile.findUnique({
    where: { id },
    include: { user: true, documents: true, categories: { include: { category: true } } },
  });
  if (!t) return fail("Not found", 404);
  if ((action === "CHANGES" || action === "REJECT") && !note) return fail("Add a note so the tradesman knows why.", 422, { note: "A note is required" });

  if (action === "APPROVE") {
    const accepted = (type: string) => t.documents.some((d) => d.type === type && d.status === "ACCEPTED" && (!d.expiresAt || d.expiresAt > new Date()));
    const missing = [
      !accepted("ID") && "photo ID",
      !accepted("INSURANCE") && "insurance",
      needsGasSafe(t) && !accepted("GAS_SAFE") && "Gas Safe",
      needsElectrical(t) && !accepted("ELECTRICAL") && "electrical registration",
    ].filter(Boolean);
    if (missing.length) return fail(`Accept these documents first: ${missing.join(", ")}.`, 422);
  }

  const status = { APPROVE: "APPROVED", CHANGES: "NEEDS_CHANGES", REJECT: "REJECTED", SUSPEND: "SUSPENDED", REACTIVATE: "APPROVED" }[action];
  await prisma.tradesmanProfile.update({
    where: { id },
    data: {
      status,
      reviewNote: action === "CHANGES" || action === "REJECT" || action === "SUSPEND" ? note ?? null : null,
      ...(action === "APPROVE" ? { approvedAt: new Date() } : {}),
    },
  });

  const tag = { APPROVE: "tradesman - approved", CHANGES: "tradesman - changes needed", REJECT: "tradesman - rejected", SUSPEND: "tradesman - suspended", REACTIVATE: "tradesman - approved" }[action];
  const contactId = await syncContact(t.user, { addTags: [tag], removeTags: ALL_TAGS.filter((x) => x !== tag) });
  const stage = action === "APPROVE" || action === "REACTIVATE" ? "APPROVED" : action === "REJECT" ? "REJECTED" : action === "CHANGES" ? "CHANGES" : null;
  if (stage) await setTradeApplicationStage(contactId, `${t.user.firstName} ${t.user.lastName}`, stage);

  const hi = `<p>Hi ${esc(t.user.firstName)},</p>`;
  const noteHtml = note ? `<blockquote style="border-left:3px solid #3d87eb;padding-left:10px;color:#555">${esc(note)}</blockquote>` : "";
  const emails: Record<string, [string, string] | null> = {
    APPROVE: ["You're approved on Builders Terminal", `${hi}<p>Good news: your Builders Terminal account is approved. We'll now email you when a job matching your trades is posted in your area.</p><p>Remember: joining is free, and you only pay a fee for a lead when a customer shortlists you. The fee is shown on each lead before you express interest.</p><p><a href="${appUrl("/tradesman")}">Go to my leads</a></p>`],
    CHANGES: ["Please update your Builders Terminal application", `${hi}<p>Thanks for applying. Before we can approve you, please update the following:</p>${noteHtml}<p><a href="${appUrl("/tradesman")}">Update my application</a></p>`],
    REJECT: ["Your Builders Terminal application", `${hi}<p>Thank you for applying to Builders Terminal. Unfortunately we're not able to approve your application.</p>${noteHtml}<p>If you have questions, just reply to this email or call us on +44 7779 991313.</p>`],
    SUSPEND: ["Your Builders Terminal account is suspended", `${hi}<p>Your account has been suspended, so you won't receive new leads.</p>${noteHtml}<p>Please contact us on +44 7779 991313 if you have questions.</p>`],
    REACTIVATE: ["Your Builders Terminal account is active again", `${hi}<p>Your account is active again and you'll receive matching leads.</p><p><a href="${appUrl("/tradesman")}">Go to my leads</a></p>`],
  };
  const e = emails[action];
  if (e) await sendMail(t.user, e[0], e[1]);
  if (action === "APPROVE" || action === "REACTIVATE") await matchOpenJobsFor(t.id);
  return ok();
}
