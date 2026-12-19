import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser } from "@/lib/auth";
import { fail, ok, readJson, sameOrigin, zodFail } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

const MAX_BYTES = 8 * 1024 * 1024;
const TYPES = ["ID", "INSURANCE", "GAS_SAFE", "ELECTRICAL", "QUALIFICATION", "OTHER"] as const;

/** Identify the file from its first bytes, so a renamed file can't pretend to be a PDF or image. */
function sniff(b: Uint8Array): string | null {
  const s = (o: number, sig: number[]) => sig.every((v, i) => b[o + i] === v);
  if (s(0, [0x25, 0x50, 0x44, 0x46])) return "application/pdf";
  if (s(0, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (s(0, [0x89, 0x50, 0x4e, 0x47])) return "image/png";
  if (s(0, [0x52, 0x49, 0x46, 0x46]) && s(8, [0x57, 0x45, 0x42, 0x50])) return "image/webp";
  return null;
}

/** Upload a document (multipart form: file, type, expiresAt). */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser(["TRADESMAN"]);
  if (!user?.tradesman) return fail("Please log in as a tradesman.", 401);
  if (!rateLimit(`upload:${user.id}`, 30, 60 * 60 * 1000)) return fail("Too many uploads. Please try again later.", 429);

  const form = await req.formData().catch(() => null);
  if (!form) return fail("Upload failed. Please try again.", 400);
  const file = form.get("file");
  const type = String(form.get("type") ?? "");
  const expiresRaw = String(form.get("expiresAt") ?? "");
  if (!(file instanceof File) || file.size === 0) return fail("Choose a file to upload.", 422, { file: "Choose a file" });
  if (!TYPES.includes(type as (typeof TYPES)[number])) return fail("Choose the document type.", 422, { type: "Choose the document type" });
  if (file.size > MAX_BYTES) return fail("Files must be 8 MB or smaller.", 422, { file: "Files must be 8 MB or smaller" });

  let expiresAt: Date | null = null;
  if (expiresRaw) {
    expiresAt = new Date(expiresRaw);
    if (Number.isNaN(expiresAt.getTime())) return fail("Enter a valid expiry date.", 422, { expiresAt: "Enter a valid date" });
    if (expiresAt <= new Date()) return fail("This document has already expired.", 422, { expiresAt: "The expiry date must be in the future" });
  } else if (type === "INSURANCE" || type === "GAS_SAFE") {
    return fail("Enter the expiry date shown on the document.", 422, { expiresAt: "Expiry date is required" });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const mimeType = sniff(bytes);
  if (!mimeType) return fail("Upload a PDF, JPG, PNG or WebP file.", 422, { file: "Upload a PDF, JPG, PNG or WebP file" });

  const fileName = file.name.replace(/[^\w.\- ]+/g, "_").slice(0, 120) || "document";
  const doc = await prisma.tradesmanDocument.create({
    data: {
      tradesmanId: user.tradesman.id,
      type,
      fileName,
      mimeType,
      size: file.size,
      expiresAt,
      file: { create: { data: Buffer.from(bytes) } },
    },
    select: { id: true },
  });
  // An approved tradesman replacing a document stays approved; admins check the new file in the review list.
  return ok({ ok: true, id: doc.id }, 201);
}

/** Save registration numbers (Gas Safe, electrical scheme). */
export async function PATCH(req: Request) {
  if (!sameOrigin(req)) return fail("Invalid origin", 403);
  const user = await apiUser(["TRADESMAN"]);
  if (!user?.tradesman) return fail("Please log in as a tradesman.", 401);
  const parsed = z
    .object({
      gasSafeNumber: z.string().trim().max(20).regex(/^\d*$/, "Gas Safe numbers are digits only").optional(),
      electricalScheme: z.enum(["", "NICEIC", "NAPIT", "ELECSA", "OTHER"]).optional(),
      electricalNumber: z.string().trim().max(30).optional(),
    })
    .safeParse(await readJson(req));
  if (!parsed.success) return zodFail(parsed.error);
  const d = parsed.data;
  await prisma.tradesmanProfile.update({
    where: { id: user.tradesman.id },
    data: {
      ...(d.gasSafeNumber !== undefined ? { gasSafeNumber: d.gasSafeNumber || null } : {}),
      ...(d.electricalScheme !== undefined ? { electricalScheme: d.electricalScheme || null } : {}),
      ...(d.electricalNumber !== undefined ? { electricalNumber: d.electricalNumber || null } : {}),
    },
  });
  return ok();
}
