import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, sameOrigin } from "@/lib/http";
import { appUrl, esc, sendMail } from "@/lib/mail";

/** Customer marks a shortlisted tradesman as hired. Everyone else on the job is told they weren't selected. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser(["CUSTOMER"]);
  if (!user) return fail("Please log in.", 401);
  const { id } = await params;
  const lead = await prisma.jobLead.findUnique({
    where: { id },
    include: { job: { include: { leads: { include: { tradesman: { include: { user: true } } } } } }, tradesman: { include: { user: true } } },
  });
  if (!lead || lead.job.customerId !== user.id) return fail("Not found.", 404);
  if (lead.job.status !== "OPEN") return fail("You've already hired someone or closed this job.", 409);
  if (lead.status !== "SHORTLISTED") return fail("Shortlist this tradesman first.", 409);

  const others = lead.job.leads.filter((l) => l.id !== id && ["SENT", "INTERESTED", "SHORTLISTED"].includes(l.status));
  await prisma.$transaction([
    prisma.job.update({ where: { id: lead.jobId }, data: { status: "HIRED", hiredLeadId: id } }),
    prisma.jobLead.update({ where: { id }, data: { status: "HIRED", hiredAt: new Date() } }),
    prisma.jobLead.updateMany({ where: { id: { in: others.map((o) => o.id) } }, data: { status: "NOT_SELECTED" } }),
  ]);

  await sendMail(
    lead.tradesman.user,
    `You've been hired: ${lead.job.title}`,
    `<p>Congratulations, ${esc(lead.tradesman.user.firstName)}! The customer has marked you as hired for <strong>${esc(lead.job.title)}</strong>.</p><p>Once the work starts they'll be asked for a review. Good luck with the job!</p><p><a href="${appUrl(`/tradesman/leads/${id}`)}">Open the lead</a></p>`,
  );
  for (const o of others.filter((o) => o.status !== "SENT")) {
    await sendMail(
      o.tradesman.user,
      `Update on "${lead.job.title}"`,
      `<p>Hi ${esc(o.tradesman.user.firstName)},</p><p>The customer has chosen another tradesman for <strong>${esc(lead.job.title)}</strong>. Thanks for your interest, and good luck with your next lead.</p>`,
    );
  }
  return ok();
}
