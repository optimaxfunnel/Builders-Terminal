import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser, startSession } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";

const schema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(60),
  lastName: z.string().trim().min(1, "Last name is required").max(60),
  phone: z
    .string()
    .trim()
    .refine((v) => v === "" || /^(\+44\s?|0)\d[\d\s]{8,12}$/.test(v), "Enter a valid UK phone number"),
});

export async function PATCH(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser();
  if (!user) return fail("Please log in.", 401);
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { ...parsed.data, phone: parsed.data.phone || null },
  });
  await startSession(updated); // refresh the name in the session cookie
  return ok();
}
