import "server-only";
import crypto from "node:crypto";
import { prisma } from "./db";

export type TokenPurpose = "RESET_PASSWORD" | "SET_PASSWORD" | "VERIFY_EMAIL" | "MAGIC_LOGIN";

/** How long each kind of emailed link stays valid. */
const TTL_MINUTES: Record<TokenPurpose, number> = {
  RESET_PASSWORD: 60,
  SET_PASSWORD: 24 * 60,
  VERIFY_EMAIL: 24 * 60,
  MAGIC_LOGIN: 15,
};

export const hashToken = (t: string) => crypto.createHash("sha256").update(t).digest("hex");

/** Creates a single-use token and returns the raw value to put in the emailed link. Older unused tokens of the same kind are revoked. */
export async function issueToken(userId: string, purpose: TokenPurpose) {
  const raw = crypto.randomBytes(32).toString("base64url");
  await prisma.$transaction([
    prisma.authToken.deleteMany({ where: { userId, purpose, usedAt: null } }),
    prisma.authToken.create({
      data: { userId, purpose, tokenHash: hashToken(raw), expiresAt: new Date(Date.now() + TTL_MINUTES[purpose] * 60_000) },
    }),
  ]);
  return raw;
}

/** Looks up a token without using it (for showing a form). */
export async function peekToken(raw: string, purposes: TokenPurpose[]) {
  const rec = await prisma.authToken.findUnique({ where: { tokenHash: hashToken(raw) }, include: { user: true } });
  if (!rec || rec.usedAt || rec.expiresAt < new Date() || !purposes.includes(rec.purpose as TokenPurpose)) return null;
  return rec;
}

/** Marks a token used. Returns the record, or null if it was invalid, expired or already used. */
export async function consumeToken(raw: string, purposes: TokenPurpose[]) {
  const rec = await peekToken(raw, purposes);
  if (!rec) return null;
  // Conditional update so two simultaneous requests can't both use the same token.
  const { count } = await prisma.authToken.updateMany({ where: { id: rec.id, usedAt: null }, data: { usedAt: new Date() } });
  return count === 1 ? rec : null;
}
