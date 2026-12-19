import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { prisma } from "./db";
import { ghlEnabled, sendGhlEmail } from "./ghl";

const configured = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER);

let transporter: Transporter | null = null;
function getTransport() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

type Recipient = string | { email: string; firstName: string; lastName: string; phone?: string | null; role?: string };

/**
 * Sends an email. Order of preference: GHL (when connected and we know the person's name, so it shows
 * on their contact), then SMTP, then the dev mailbox (/admin/emails). Never throws.
 */
export async function sendMail(recipient: Recipient, subject: string, bodyHtml: string) {
  const to = typeof recipient === "string" ? recipient : recipient.email;
  const html = layout(subject, bodyHtml);
  try {
    if (typeof recipient !== "string" && ghlEnabled()) {
      if (await sendGhlEmail(recipient, subject, html)) {
        await prisma.emailLog.create({ data: { to, subject, html, status: "SENT" } });
        return;
      }
    }
    if (!configured()) {
      await prisma.emailLog.create({ data: { to, subject, html, status: "LOGGED" } });
      return;
    }
    await getTransport().sendMail({ from: process.env.MAIL_FROM, to, subject, html });
    await prisma.emailLog.create({ data: { to, subject, html, status: "SENT" } });
  } catch (e) {
    await prisma.emailLog
      .create({ data: { to, subject, html, status: "FAILED", error: String(e) } })
      .catch(() => {});
  }
}

export function esc(s: string) {
  const map: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return s.replace(/[&<>"']/g, (c) => map[c]);
}

export const appUrl = (path = "") => (process.env.APP_URL || "http://localhost:3000") + path;

function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#eef2f7;font-family:Ubuntu,Arial,sans-serif;color:#4a4d54">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
<table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:6px;overflow:hidden">
<tr><td style="background:#3d87eb;color:#fff;padding:18px 24px;font-size:20px;font-weight:bold">Builders Terminal</td></tr>
<tr><td style="padding:24px;font-size:15px;line-height:1.6"><h2 style="margin-top:0;color:#333;font-weight:500">${esc(title)}</h2>${body}</td></tr>
<tr><td style="padding:16px 24px;font-size:12px;color:#999;border-top:1px solid #eee">Builders Terminal &middot; Call us +44 7779 991313</td></tr>
</table></td></tr></table></body></html>`;
}
