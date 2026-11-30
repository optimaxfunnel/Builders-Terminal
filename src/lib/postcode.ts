// UK postcode helpers. Lookups use postcodes.io (free, no API key).
export const UK_POSTCODE = /^([A-Z]{1,2}\d[A-Z\d]?)\s*(\d[A-Z]{2})$/i;

export function normalisePostcode(raw: string) {
  const m = raw.trim().toUpperCase().match(UK_POSTCODE);
  return m ? `${m[1]} ${m[2]}` : null;
}

export type PostcodeInfo = { lat: number; lng: number; area: string | null };

export async function lookupPostcode(pc: string): Promise<PostcodeInfo | null> {
  try {
    const res = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(pc)}`, {
      signal: AbortSignal.timeout(4000),
      cache: "force-cache",
    });
    if (!res.ok) return null;
    const j = await res.json();
    const r = j.result;
    if (!r || r.latitude == null) return null;
    return { lat: r.latitude, lng: r.longitude, area: r.admin_district ?? null };
  } catch {
    return null; // offline or service down: caller degrades gracefully
  }
}

/** Great-circle distance in miles. */
export function milesBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 3958.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
