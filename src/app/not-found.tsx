import Link from "next/link";
import { HardHat } from "lucide-react";

export default function NotFound() {
  return (
    <main className="bg-page py-20">
      <div className="container-bt max-w-[640px] text-center">
        <HardHat className="mx-auto h-16 w-16 text-brand" strokeWidth={1.3} />
        <p className="mt-4 text-[64px] leading-none font-light text-ink">404</p>
        <h1 className="mt-2 text-[24px] font-normal text-ink">Sorry, we couldn&apos;t find that page</h1>
        <p className="mt-2">It may have moved, or the link may be wrong.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/" className="btn-primary">Go to home</Link>
          <Link href="/post-job" className="btn-outline">Post a job</Link>
        </div>
      </div>
    </main>
  );
}
