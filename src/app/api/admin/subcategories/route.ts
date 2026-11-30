import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";

const schema = z.object({
  categoryId: z.number().int(),
  name: z.string().trim().min(2, "Name is required").max(80),
  description: z.string().trim().max(200).default(""),
});

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  if (!(await apiUser(["ADMIN"]))) return fail("Forbidden", 403);
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const d = parsed.data;
  if (!(await prisma.category.findUnique({ where: { id: d.categoryId } }))) return fail("Category not found", 404);
  const max = await prisma.subCategory.aggregate({ where: { categoryId: d.categoryId }, _max: { sortOrder: true } });
  await prisma.subCategory.create({
    data: { categoryId: d.categoryId, name: d.name, description: d.description || d.name, sortOrder: (max._max.sortOrder ?? 0) + 1 },
  });
  return ok({ ok: true }, 201);
}
