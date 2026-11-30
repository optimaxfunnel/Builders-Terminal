import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, homeFor } from "@/lib/auth";
import RegisterForm from "./RegisterForm";

export const metadata: Metadata = { title: "Sign Up", alternates: { canonical: "/register" } };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const session = await getSession();
  if (session) redirect(homeFor(session.role));
  const { email } = await searchParams;
  return (
    <main className="bg-page py-14">
      <div className="container-bt max-w-[560px]">
        <div className="card p-6 md:p-10">
          <h1 className="mb-6 text-[26px] font-normal text-brand">Member Sign Up</h1>
          <RegisterForm defaultEmail={email ?? ""} />
        </div>
      </div>
    </main>
  );
}
