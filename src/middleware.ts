import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session-token";

const AREAS: [string, string[]][] = [
  ["/dashboard", ["CUSTOMER"]],
  ["/tradesman", ["TRADESMAN"]],
  ["/admin", ["ADMIN"]],
];

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const area = AREAS.find(([p]) => pathname === p || pathname.startsWith(p + "/"));
  if (!area) return NextResponse.next();

  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (!session) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname + search);
    if (area[0] === "/tradesman") url.searchParams.set("type", "tradesman");
    return NextResponse.redirect(url);
  }
  if (!area[1].includes(session.role)) {
    const home = session.role === "ADMIN" ? "/admin" : session.role === "TRADESMAN" ? "/tradesman" : "/dashboard";
    return NextResponse.redirect(new URL(home, req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*", "/tradesman/:path*", "/admin/:path*"] };
