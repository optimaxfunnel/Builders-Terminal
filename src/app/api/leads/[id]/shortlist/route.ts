import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, sameOrigin } from "@/lib/http";
import { appUrl, esc, sendMail } from "@/lib/mail";

// Customer shortlists an interested tradesman: contact details are shared both ways.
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
  if (lead.job.status === "CLOSED") return fail("This job is closed.", 409);
  if (lead.status !== "INTERESTED" && lead.status !== "SHORTLISTED") return fail("This tradesman hasn't registered interest.", 409);
  if (lead.status === "SHORTLISTED") return ok();

  await prisma.jobLead.update({ where: { id }, data: { status: "SHORTLISTED" } });
  const j = lead.job;
  await sendMail(
    lead.tradesman.user.email,
    `You've been shortlisted: ${j.title}`,
    `<p>Good news, ${esc(lead.tradesman.user.firstName)}! ${esc(j.contactName)} has shortlisted you for <strong>${esc(j.title)}</strong>.</p>
     <p>Contact them to arrange a quote:<br>Phone: <a href="tel:${esc(j.contactPhone)}">${esc(j.contactPhone)}</a><br>Email: <a href="mailto:${esc(j.customer.email)}">${esc(j.customer.email)}</a><br>Postcode: ${esc(j.postcode)}</p>
     <p><a href="${appUrl(`/tradesman/leads/${lead.id}`)}">View lead</a></p>`,
  );
  return ok();
}
