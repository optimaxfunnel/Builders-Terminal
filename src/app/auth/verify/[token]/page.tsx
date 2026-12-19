import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { getSession, homeFor } from "@/lib/auth";
import { consumeToken } from "@/lib/tokens";
import { syncContact } from "@/lib/ghl";

export const metadata: Metadata = { title: "Confirm your email", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function VerifyEmailPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const rec = await consumeToken(token, ["VERIFY_EMAIL"]);
  if (rec && !rec.user.emailVerifiedAt) {
    const user = await prisma.user.update({ where: { id: rec.userId }, data: { emailVerifiedAt: new Date() } });
    await syncContact(user, { addTags: ["email confirmed"] });
  }
  const session = await getSession();
  const next = session ? homeFor(session.role) : "/login";

  return (
    <main className="bg-page py-14">
      <div className="container-bt max-w-[520px]">
        <div className="card p-6 text-center md:p-10">
          {rec ? (
            <>
              <h1 className="mb-3 text-[26px] font-normal text-brand">Email confirmed</h1>
              <p className="mb-6">Thanks, your email address is confirmed.</p>
            </>
          ) : (
            <>
              <h1 className="mb-3 text-[26px] font-normal text-brand">Link expired</h1>
              <p className="mb-6">This confirmation link is invalid, expired or already used. Sign in and choose &quot;Resend confirmation email&quot; to get a new one.</p>
            </>
          )}
          <Link href={next} className="btn-primary">{session ? "Go to my account" : "Sign in"}</Link>
        </div>
      </div>
    </main>
  );
}
