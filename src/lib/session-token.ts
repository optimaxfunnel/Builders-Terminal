// Edge-safe JWT helpers (used by middleware and server code).
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "bt_session";
export type Role = "CUSTOMER" | "TRADESMAN" | "ADMIN";
export type SessionPayload = { uid: string; role: Role; name: string; sv?: number };

function key() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error("SESSION_SECRET is not set");
  return new TextEncoder().encode(s);
}

export async function signSession(p: SessionPayload) {
  return new SignJWT(p).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("30d").sign(key());
}

export async function verifySession(token?: string): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    return { uid: payload.uid as string, role: payload.role as Role, name: payload.name as string, sv: (payload.sv as number) ?? 0 };
  } catch {
    return null;
  }
}
