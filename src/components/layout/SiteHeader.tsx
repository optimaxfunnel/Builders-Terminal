import { getSession, homeFor } from "@/lib/auth";
import HeaderNav from "./HeaderNav";

export default async function SiteHeader() {
  const session = await getSession();
  return (
    <HeaderNav
      user={session ? { name: session.name, role: session.role, home: homeFor(session.role) } : null}
    />
  );
}
