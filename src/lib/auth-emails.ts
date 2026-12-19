import "server-only";
import { issueToken } from "./tokens";
import { appUrl, esc, sendMail } from "./mail";

type U = { id: string; email: string; firstName: string; lastName: string; phone?: string | null; role?: string };

export async function sendVerifyEmail(user: U) {
  const t = await issueToken(user.id, "VERIFY_EMAIL");
  await sendMail(
    user,
    "Confirm your email address",
    `<p>Hi ${esc(user.firstName)},</p><p>Please confirm your email address for Builders Terminal. This link works for 24 hours:</p>
     <p><a href="${appUrl(`/auth/verify/${t}`)}">Confirm my email</a></p><p>If you didn't create an account, you can ignore this email.</p>`,
  );
}

/** For accounts created without a password (e.g. a customer's first job). */
export async function sendSetPasswordEmail(user: U) {
  const t = await issueToken(user.id, "SET_PASSWORD");
  await sendMail(
    user,
    "Set your Builders Terminal password",
    `<p>Hi ${esc(user.firstName)},</p><p>We've created your Builders Terminal account so you can follow your job and talk to tradesmen. Choose a password to finish setting it up. This link works for 24 hours:</p>
     <p><a href="${appUrl(`/password/reset/${t}`)}">Set my password</a></p>`,
  );
}

export async function sendResetEmail(user: U) {
  const t = await issueToken(user.id, "RESET_PASSWORD");
  await sendMail(
    user,
    "Reset your Builders Terminal password",
    `<p>Hi ${esc(user.firstName)},</p><p>We received a request to reset your password. This link works for 60 minutes:</p>
     <p><a href="${appUrl(`/password/reset/${t}`)}">Reset my password</a></p><p>If you didn't ask for this, you can ignore this email.</p>`,
  );
}

export async function sendMagicLinkEmail(user: U) {
  const t = await issueToken(user.id, "MAGIC_LOGIN");
  await sendMail(
    user,
    "Your Builders Terminal sign-in link",
    `<p>Hi ${esc(user.firstName)},</p><p>Use this link to sign in. It works once, for 15 minutes:</p>
     <p><a href="${appUrl(`/auth/magic/${t}`)}">Sign in to Builders Terminal</a></p><p>If you didn't ask for this, you can ignore this email.</p>`,
  );
}
