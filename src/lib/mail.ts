import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { prisma } from "./db";

const resendEnabled = () => Boolean(process.env.RESEND_API_KEY);
const smtpEnabled = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER);

/** False when no email service is set up, so emails are only stored in the log. */
export const mailEnabled = () => resendEnabled() || smtpEnabled();

const from = () => process.env.MAIL_FROM || "Builders Terminal <no-reply@mail.buildersterminal.com>";
const replyTo = () => process.env.MAIL_REPLY_TO || undefined;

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

type Recipient = string | { email: string };

/**
 * Sends through Resend's web API (Railway can block SMTP ports). Retries when Resend is busy; the
 * idempotency key stops a retry from delivering the same email twice.
 */
async function sendWithResend(to: string, subject: string, html: string) {
  const key = crypto.randomUUID();
  for (let attempt = 1; ; attempt++) {
    let problem: string;
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
          "Idempotency-Key": key,
        },
        body: JSON.stringify({ from: from(), to: [to], subject, html, reply_to: replyTo() }),
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) return;
      problem = `Resend ${res.status}: ${(await res.text()).slice(0, 300)}`;
      if (res.status !== 429 && res.status < 500) throw new MailRejected(problem);
    } catch (e) {
      if (e instanceof MailRejected) throw e;
      problem = `Resend unreachable: ${String(e)}`;
    }
    if (attempt === 3) throw new Error(problem);
    await new Promise((r) => setTimeout(r, attempt * 1000));
  }
}

class MailRejected extends Error {}

/**
 * Sends an email through Resend, or SMTP if only that is set up. With neither, it is just stored
 * in the log (/admin/emails). Never throws.
 */
export async function sendMail(recipient: Recipient, subject: string, bodyHtml: string) {
  const to = typeof recipient === "string" ? recipient : recipient.email;
  const html = layout(subject, bodyHtml);
  try {
    if (resendEnabled()) await sendWithResend(to, subject, html);
    else if (smtpEnabled()) await getTransport().sendMail({ from: from(), to, subject, html, replyTo: replyTo() });
    await prisma.emailLog.create({ data: { to, subject, html, status: mailEnabled() ? "SENT" : "LOGGED" } });
  } catch (e) {
    console.error("[mail] not sent:", e instanceof Error ? e.message : e);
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
