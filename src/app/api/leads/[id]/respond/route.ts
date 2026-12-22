import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { appUrl, esc, sendMail } from "@/lib/mail";
import { contactDetailsIn } from "@/lib/market";
import { canReceiveLeads, cardRequired } from "@/lib/tradesman";

const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("INTERESTED"),
    message: z.string().trim().min(20, "Write at least 20 characters: say why you're right for the job").max(1500),
    estimate: z.string().trim().max(60).optional().or(z.literal("")),
  }),
  z.object({ action: z.literal("DECLINED") }),
]);

/** Tradesman expresses interest in a lead (free) or passes on it. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser(["TRADESMAN"]);
  if (!user?.tradesman) return fail("Please log in as a tradesman.", 401);
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const { id } = await params;

  const lead = await prisma.jobLead.findUnique({ where: { id }, include: { job: { include: { customer: true } } } });
  if (!lead || lead.tradesmanId !== user.tradesman.id) return fail("Lead not found.", 404);
  if (lead.job.status !== "OPEN") return fail("This job is no longer taking interest.", 409);
  if (["SHORTLISTED", "HIRED"].includes(lead.status)) return fail("You've already been shortlisted for this job.", 409);

  if (parsed.data.action === "DECLINED") {
    await prisma.jobLead.update({ where: { id }, data: { status: "DECLINED" } });
    return ok();
  }

  const t = await prisma.tradesmanProfile.findUniqueOrThrow({ where: { id: user.tradesman.id }, include: { documents: true, categories: { include: { category: true } } } });
  if (!canReceiveLeads(t, { cardRequired: cardRequired() })) {
    return fail("Your account isn't able to respond to leads right now. Check the to-do list on your account page.", 403);
  }
  const found = contactDetailsIn(`${parsed.data.message} ${parsed.data.estimate ?? ""}`);
  if (found) {
    return fail(`Please remove ${found}. Contact details are shared automatically if the customer shortlists you.`, 422, { message: `Remove ${found}` });
  }

  const first = lead.status !== "INTERESTED";
  await prisma.$transaction([
    prisma.jobLead.update({
      where: { id },
      data: { status: "INTERESTED", message: parsed.data.message, estimate: parsed.data.estimate || null, interestedAt: lead.interestedAt ?? new Date(), lastMessageAt: new Date() },
    }),
    ...(first ? [prisma.message.create({ data: { leadId: id, senderRole: "TRADESMAN", body: parsed.data.message } })] : []),
  ]);

  if (first) {
    const name = t.tradingName || `${user.firstName} ${user.lastName}`;
    await sendMail(
      lead.job.customer,
      `${name} is interested in your job`,
      `<p>Hi ${esc(lead.job.customer.firstName)},</p><p><strong>${esc(name)}</strong> is interested in <strong>${esc(lead.job.title)}</strong>:</p>
       <blockquote style="border-left:3px solid #3d87eb;padding-left:10px;color:#555">${esc(parsed.data.message)}</blockquote>
       ${parsed.data.estimate ? `<p>Rough estimate: <strong>${esc(parsed.data.estimate)}</strong></p>` : ""}
       <p>Read their profile and reviews, reply, and shortlist them if you'd like to talk. Your contact details are only shared with tradesmen you shortlist.</p>
       <p><a href="${appUrl(`/dashboard/jobs/${lead.jobId}`)}">See who's interested</a></p>`,
    );
  }
  return ok();
}
