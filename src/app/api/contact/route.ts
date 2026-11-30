import { prisma } from "@/lib/db";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { appUrl, esc, sendMail } from "@/lib/mail";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { contactSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!rateLimit(`contact:${clientIp(req)}`, 5, 60 * 60 * 1000)) return fail("Too many messages. Please try again later.", 429);
  const parsed = contactSchema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const m = await prisma.contactMessage.create({ data: parsed.data });
  const to = process.env.ADMIN_NOTIFY_EMAIL;
  if (to) {
    await sendMail(
      to,
      `New contact message from ${m.name}`,
      `<p><strong>${esc(m.name)}</strong> &lt;${esc(m.email)}&gt; &middot; ${esc(m.phone)}</p><p>${esc(m.message).replace(/\n/g, "<br>")}</p><p><a href="${appUrl("/admin/messages")}">View in admin</a></p>`,
    );
  }
  return ok({ ok: true }, 201);
}
