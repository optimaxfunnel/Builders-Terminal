import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./db";
import { SESSION_COOKIE, signSession, verifySession, type Role } from "./session-token";

export async function getSession() {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
}

export async function getCurrentUser() {
  const s = await getSession();
  if (!s) return null;
  const user = await prisma.user.findUnique({ where: { id: s.uid }, include: { tradesman: true } });
  // A session from before "log out of all devices" (or a deleted account) is no longer valid.
  if (!user || (s.sv ?? 0) !== user.sessionVersion) return null;
  return user;
}

export async function startSession(user: { id: string; role: string; firstName: string; sessionVersion?: number }) {
  const token = await signSession({ uid: user.id, role: user.role as Role, name: user.firstName, sv: user.sessionVersion ?? 0 });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** For server components: redirect to login if not signed in with one of the given roles. */
export async function requireUser(roles?: Role[]) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (roles && !roles.includes(user.role as Role)) redirect(homeFor(user.role));
  return user;
}

/** For route handlers: returns the user or null. */
export async function apiUser(roles?: Role[]) {
  const user = await getCurrentUser();
  if (!user) return null;
  if (roles && !roles.includes(user.role as Role)) return null;
  return user;
}

export function homeFor(role: string) {
  return role === "ADMIN" ? "/admin" : role === "TRADESMAN" ? "/tradesman" : "/dashboard";
}
