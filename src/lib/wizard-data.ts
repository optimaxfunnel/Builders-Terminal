import "server-only";
import { prisma } from "./db";
import { getCurrentUser } from "./auth";

/** Categories plus the signed-in customer's details, for the Post a Job wizard. */
export async function wizardData() {
  const [categories, user] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    getCurrentUser(),
  ]);
  const prefill =
    user && user.role === "CUSTOMER" && user.passwordHash
      ? { name: `${user.firstName} ${user.lastName}`.trim(), email: user.email, phone: user.phone ?? "" }
      : null;
  return { categories, prefill };
}
