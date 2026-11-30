import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";

const schema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    password: z.string().min(8, "Password must be at least 8 characters").max(100),
    passwordConfirmation: z.string(),
  })
  .refine((d) => d.password === d.passwordConfirmation, { message: "Passwords do not match", path: ["passwordConfirmation"] });

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser();
  if (!user?.passwordHash) return fail("Please log in.", 401);
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  if (!(await bcrypt.compare(parsed.data.currentPassword, user.passwordHash))) {
    return fail("Current password is incorrect.", 422, { currentPassword: "Current password is incorrect" });
  }
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(parsed.data.password, 10) } });
  return ok();
}
