import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, sameOrigin } from "@/lib/http";
import { appUrl, esc, sendMail } from "@/lib/mail";
import { money, shortlistLimit } from "@/lib/market";

/**
 * Customer shortlists an interested tradesman. This is the MyBuilder moment: contact details are
 * shared both ways and the tradesman is charged the job's lead fee (billed weekly to their card).
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser(["CUSTOMER"]);
  if (!user) return fail("Please log in.", 401);
  const { id } = await params;
  const lead = await prisma.jobLead.findUnique({
    where: { id },
    include: { job: { include: { customer: true } }, tradesman: { include: { user: true } } },
  });
  if (!lead || lead.job.customerId !== user.id) return fail("Not found.", 404);
  if (lead.job.status !== "OPEN") return fail("This job isn't open any more.", 409);
  if (lead.status === "SHORTLISTED" || lead.status === "HIRED") return ok();
  if (lead.status !== "INTERESTED") return fail("This tradesman hasn't expressed interest.", 409);
  if (lead.tradesman.status !== "APPROVED") return fail("This tradesman isn't available at the moment.", 409);

  const limit = await shortlistLimit();
  const already = await prisma.jobLead.count({ where: { jobId: lead.jobId, status: { in: ["SHORTLISTED", "HIRED"] } } });
  if (already >= limit) return fail(`You can shortlist up to ${limit} tradesmen per job.`, 409);

  // The conditional update makes a double-click (or two tabs) charge only once.
  const fee = lead.job.leadFeePence;
  const done = await prisma.$transaction(async (tx) => {
    const { count } = await tx.jobLead.updateMany({ where: { id, status: "INTERESTED" }, data: { status: "SHORTLISTED", shortlistedAt: new Date() } });
    if (count !== 1) return false;
    await tx.leadCharge.create({ data: { leadId: id, tradesmanId: lead.tradesmanId, amountPence: fee } });
    return true;
  });
  if (!done) return ok();

  const j = lead.job;
  const t = lead.tradesman;
  const tName = t.tradingName || `${t.user.firstName} ${t.user.lastName}`;
  await sendMail(
    t.user,
    `You've been shortlisted: ${j.title}`,
    `<p>Good news, ${esc(t.user.firstName)}! ${esc(j.customer.firstName)} has shortlisted you for <strong>${esc(j.title)}</strong>.</p>
     <p>Contact them to arrange a visit and quote:<br>Name: ${esc(j.contactName)}<br>Phone: <a href="tel:${esc(j.contactPhone)}">${esc(j.contactPhone)}</a><br>Email: <a href="mailto:${esc(j.customer.email)}">${esc(j.customer.email)}</a><br>Postcode: ${esc(j.postcode)}</p>
     <p>A lead fee of <strong>${money(fee)}</strong> has been added to your account and will be included in your next weekly invoice.</p>
     <p><a href="${appUrl(`/tradesman/leads/${lead.id}`)}">Open the lead</a></p>`,
  );
  await sendMail(
    j.customer,
    `You've shortlisted ${tName}`,
    `<p>Hi ${esc(j.customer.firstName)},</p><p>We've shared your contact details with <strong>${esc(tName)}</strong>, and theirs with you, so you can arrange a visit and quote for <strong>${esc(j.title)}</strong>.</p>
     <p>Phone: <a href="tel:${esc(t.user.phone ?? "")}">${esc(t.user.phone ?? "")}</a><br>Email: <a href="mailto:${esc(t.user.email)}">${esc(t.user.email)}</a></p>
     <p>When you choose someone, mark them as hired on your job page, and leave a review once the work has started.</p>
     <p><a href="${appUrl(`/dashboard/jobs/${j.id}`)}">View your job</a></p>`,
  );
  return ok();
}
