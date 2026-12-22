import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, sameOrigin } from "@/lib/http";
import { MAX_UPLOAD_BYTES, safeFileName, sniffType } from "@/lib/files";
import { rateLimit } from "@/lib/rate-limit";

const MAX_PHOTOS = 8;

/** Customer adds a photo to their job (multipart: file). */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser(["CUSTOMER"]);
  if (!user) return fail("Please log in.", 401);
  if (!rateLimit(`photo:${user.id}`, 40, 60 * 60 * 1000)) return fail("Too many uploads. Please try again later.", 429);
  const { id } = await params;
  const job = await prisma.job.findFirst({ where: { id, customerId: user.id }, include: { _count: { select: { photos: true } } } });
  if (!job) return fail("Not found", 404);
  if (job._count.photos >= MAX_PHOTOS) return fail(`You can add up to ${MAX_PHOTOS} photos.`, 422);

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0) return fail("Choose a photo to upload.", 422, { file: "Choose a photo" });
  if (file.size > MAX_UPLOAD_BYTES) return fail("Photos must be 8 MB or smaller.", 422, { file: "Photos must be 8 MB or smaller" });
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mimeType = sniffType(bytes);
  if (!mimeType || mimeType === "application/pdf") return fail("Upload a JPG, PNG or WebP photo.", 422, { file: "Upload a JPG, PNG or WebP photo" });

  const photo = await prisma.jobPhoto.create({
    data: { jobId: job.id, fileName: safeFileName(file.name, "photo"), mimeType, size: file.size, data: Buffer.from(bytes) },
    select: { id: true },
  });
  return ok({ ok: true, id: photo.id }, 201);
}
