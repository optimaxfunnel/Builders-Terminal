import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, homeFor } from "@/lib/auth";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Login", alternates: { canonical: "/login" } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; type?: string }> }) {
  const session = await getSession();
  if (session) redirect(homeFor(session.role));
  const { next, type } = await searchParams;
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : undefined;
  return (
    <main className="bg-page py-14">
      <div className="container-bt max-w-[900px]">
        <div className="card grid gap-8 p-6 md:grid-cols-2 md:p-10">
          <div>
            <h1 className="mb-6 text-[26px] font-normal text-brand">Member Sign In</h1>
            <LoginForm next={safeNext} defaultType={type === "tradesman" ? "TRADESMAN" : "CUSTOMER"} />
          </div>
          <div className="flex flex-col items-center justify-center border-t border-line pt-8 text-center md:border-t-0 md:border-l md:pt-0 md:pl-8">
            <h2 className="text-[18px] text-brand">New to Builders Terminal?</h2>
            <p className="mt-3 text-[14px]">Get started now. It&apos;s fast and easy!</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Link href="/register" className="btn-primary">Sign Up</Link>
              <Link href="/register-builder" className="btn-outline">Join as a tradesman</Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
