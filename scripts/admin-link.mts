// Create (or find) an admin account and print a one-time sign-in link (valid 15 minutes).
// Usage: npm run admin:link -- someone@example.com "First" "Last"
// Run it where DATABASE_URL and APP_URL point at the right environment (local, or Railway).
import crypto from "node:crypto";
import { PrismaClient } from "@prisma/client";

const [email, firstName = "Admin", lastName = "User"] = process.argv.slice(2);
if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error('Usage: npm run admin:link -- someone@example.com "First" "Last"');
  process.exit(1);
}

const prisma = new PrismaClient();
const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
if (existing && existing.role !== "ADMIN") {
  console.error(`${email} already has a ${existing.role.toLowerCase()} account. Use a different email for the admin login.`);
  process.exit(1);
}
const user =
  existing ??
  (await prisma.user.create({
    data: { role: "ADMIN", firstName, lastName, email: email.toLowerCase(), emailVerifiedAt: new Date() },
  }));

const raw = crypto.randomBytes(32).toString("base64url");
await prisma.authToken.create({
  data: {
    userId: user.id,
    purpose: "MAGIC_LOGIN",
    tokenHash: crypto.createHash("sha256").update(raw).digest("hex"),
    expiresAt: new Date(Date.now() + 15 * 60_000),
  },
});
console.log(`Sign-in link for ${user.email} (works once, for 15 minutes). After signing in, set a password under Account settings:`);
console.log(`${process.env.APP_URL || "http://localhost:3000"}/auth/magic/${raw}`);
await prisma.$disconnect();
