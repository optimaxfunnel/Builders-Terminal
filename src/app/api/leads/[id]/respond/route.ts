import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { appUrl, esc, sendMail } from "@/lib/mail";
import { canReceiveLeads, cardRequired } from "@/lib/tradesman";

const schema = z.object({
  action: z.enum(["INTERESTED", "DECLINED"]),
  message: z.string().trim().max(1000).optional(),
});

// Tradesman registers interest in (or declines) a lead.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser(["TRADESMAN"]);
  if (!user?.tradesman) return fail("Please log in as a tradesman.", 401);
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const { id } = await params;

  const lead = await prisma.jobLead.findUnique({ where: { id }, include: { job: { include: { customer: true } } } });
  if (!lead || lead.tradesmanId !== user.tradesman.id) return fail("Lead not found.", 404);
  if (lead.job.status === "CLOSED") return fail("This job has been closed by the customer.", 409);
  if (lead.status === "SHORTLISTED") return fail("You've already been shortlisted for this job.", 409);
  if (parsed.data.action === "INTERESTED") {
    const t = await prisma.tradesmanProfile.findUnique({ where: { id: user.tradesman.id }, include: { documents: true, categories: { include: { category: true } } } });
    if (!t || !canReceiveLeads(t, { cardRequired: cardRequired() })) {
      return fail("Your account isn't approved to respond to leads yet. Check the to-do list on your account page.", 403);
    }
  }

  await prisma.jobLead.update({
    where: { id },
    data: { status: parsed.data.action, message: parsed.data.action === "INTERESTED" ? parsed.data.message || null : lead.message },
  });

  if (parsed.data.action === "INTERESTED" && lead.status !== "INTERESTED") {
    const t = user.tradesman;
    const name = t.tradingName || `${user.firstName} ${user.lastName}`;
    const hasAccount = Boolean(lead.job.customer.passwordHash);
    await sendMail(
      lead.job.customer.email,
      `${name} is interested in your job`,
      `<p>Hi ${esc(lead.job.contactName)},</p><p><strong>${esc(name)}</strong> would like to quote for <strong>${esc(lead.job.title)}</strong>.</p>
       ${parsed.data.message ? `<blockquote style="border-left:3px solid #3d87eb;padding-left:10px;color:#555">${esc(parsed.data.message)}</blockquote>` : ""}
       <p>${hasAccount ? `<a href="${appUrl(`/dashboard/jobs/${lead.jobId}`)}">Review and shortlist</a>` : `<a href="${appUrl(`/register?email=${encodeURIComponent(lead.job.customer.email)}`)}">Create your free account</a> to review and shortlist tradesmen.`}</p>`,
    );
  }
  return ok();
}
