import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { appUrl, esc, sendMail } from "@/lib/mail";
import { contactDetailsIn } from "@/lib/market";
import { rateLimit } from "@/lib/rate-limit";

async function loadFor(leadId: string, userId: string, role: string, tradesmanId?: string) {
  const lead = await prisma.jobLead.findUnique({
    where: { id: leadId },
    include: { job: { include: { customer: true } }, tradesman: { include: { user: true } } },
  });
  if (!lead) return null;
  if (role === "CUSTOMER" && lead.job.customerId === userId) return { lead, side: "CUSTOMER" as const };
  if (role === "TRADESMAN" && lead.tradesmanId === tradesmanId) return { lead, side: "TRADESMAN" as const };
  return null;
}

/** Conversation for one lead. Marks the other side's messages as read. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await apiUser(["CUSTOMER", "TRADESMAN"]);
  if (!user) return fail("Please log in.", 401);
  const { id } = await params;
  const ctx = await loadFor(id, user.id, user.role, user.tradesman?.id);
  if (!ctx) return fail("Not found", 404);
  await prisma.message.updateMany({ where: { leadId: id, senderRole: { not: ctx.side }, readAt: null }, data: { readAt: new Date() } });
  const messages = await prisma.message.findMany({ where: { leadId: id }, orderBy: { createdAt: "asc" }, select: { id: true, senderRole: true, body: true, createdAt: true } });
  return ok({ ok: true, messages, me: ctx.side });
}

/**
 * Send a message. Before the customer shortlists the tradesman, neither side can share phone numbers,
 * emails or links (that's what the lead fee pays for). After shortlisting, anything goes.
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser(["CUSTOMER", "TRADESMAN"]);
  if (!user) return fail("Please log in.", 401);
  if (!rateLimit(`msg:${user.id}`, 60, 60 * 60 * 1000)) return fail("You're sending messages too quickly. Please wait a little.", 429);
  const parsed = z.object({ body: z.string().trim().min(1, "Write a message").max(2000) }).safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const { id } = await params;
  const ctx = await loadFor(id, user.id, user.role, user.tradesman?.id);
  if (!ctx) return fail("Not found", 404);
  const { lead, side } = ctx;
  if (!["INTERESTED", "SHORTLISTED", "HIRED"].includes(lead.status)) return fail("You can message once the tradesman has expressed interest.", 409);

  const contactShared = lead.status === "SHORTLISTED" || lead.status === "HIRED";
  if (!contactShared) {
    const found = contactDetailsIn(parsed.data.body);
    if (found) {
      return fail(
        side === "CUSTOMER"
          ? `Please remove ${found}. Shortlist this tradesman to share contact details.`
          : `Please remove ${found}. Contact details are shared when the customer shortlists you.`,
        422,
        { body: `Remove ${found}` },
      );
    }
  }

  // Email the other side, but not for every message in a quick back-and-forth.
  const recentFromMe = await prisma.message.findFirst({
    where: { leadId: id, senderRole: side, createdAt: { gte: new Date(Date.now() - 15 * 60_000) } },
    select: { id: true },
  });
  await prisma.$transaction([
    prisma.message.create({ data: { leadId: id, senderRole: side, body: parsed.data.body } }),
    prisma.jobLead.update({ where: { id }, data: { lastMessageAt: new Date() } }),
  ]);
  if (!recentFromMe) {
    const tName = lead.tradesman.tradingName || `${lead.tradesman.user.firstName} ${lead.tradesman.user.lastName}`;
    const to = side === "CUSTOMER" ? lead.tradesman.user : lead.job.customer;
    const from = side === "CUSTOMER" ? lead.job.customer.firstName : tName;
    const link = side === "CUSTOMER" ? appUrl(`/tradesman/leads/${lead.id}`) : appUrl(`/dashboard/jobs/${lead.jobId}/t/${lead.id}`);
    await sendMail(
      to,
      `New message about "${lead.job.title}"`,
      `<p>${esc(from)} sent you a message:</p><blockquote style="border-left:3px solid #3d87eb;padding-left:10px;color:#555">${esc(parsed.data.body.slice(0, 500))}</blockquote><p><a href="${link}">Reply</a></p>`,
    );
  }
  return ok({ ok: true }, 201);
}
