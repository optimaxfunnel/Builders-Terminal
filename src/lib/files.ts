// Shared upload checks. Files are identified by their first bytes, not their name.
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

export function sniffType(b: Uint8Array): string | null {
  const s = (o: number, sig: number[]) => sig.every((v, i) => b[o + i] === v);
  if (s(0, [0x25, 0x50, 0x44, 0x46])) return "application/pdf";
  if (s(0, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (s(0, [0x89, 0x50, 0x4e, 0x47])) return "image/png";
  if (s(0, [0x52, 0x49, 0x46, 0x46]) && s(8, [0x57, 0x45, 0x42, 0x50])) return "image/webp";
  return null;
}

export const safeFileName = (name: string, fallback = "file") => name.replace(/[^\w.\- ]+/g, "_").slice(0, 120) || fallback;
