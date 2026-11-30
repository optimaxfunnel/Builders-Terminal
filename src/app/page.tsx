import Link from "next/link";
import { Wrench } from "lucide-react";
import { prisma } from "@/lib/db";
import { TRADE_LINKS } from "@/data/categories";
import { HeroBuilder, LaptopScene, TradesmanScene } from "@/components/illustrations";
import Testimonials from "@/components/home/Testimonials";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const testimonials = await prisma.testimonial.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true, quote: true, rating: true },
  });

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden bg-page lg:bg-white">
        <svg
          className="absolute top-0 right-0 hidden h-full w-[58%] lg:block"
          viewBox="0 0 600 600"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M120 0 C 60 120, 180 200, 90 320 C 10 430, 120 560, 60 600 L600 600 L600 0 Z" fill="#3d87eb" />
          <path d="M160 0 C 110 110, 210 190, 140 300 C 80 400, 170 520, 120 600 L600 600 L600 0 Z" fill="#2f7be0" opacity=".35" />
        </svg>
        <svg className="absolute top-0 left-0 hidden h-full w-[45%] lg:block" viewBox="0 0 500 600" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0 H380 C 300 150, 420 260, 330 380 C 260 470, 330 560, 300 600 H0 Z" fill="#eef2f7" />
        </svg>

        <div className="container-bt relative grid items-center gap-8 py-10 lg:min-h-[560px] lg:grid-cols-2 lg:py-16">
          <div className="order-2 lg:order-1">
            <h1 className="hidden text-[44px] leading-tight font-light text-ink lg:block">
              Welcome To
              <br />
              <span className="text-brand">Builders</span> Terminal
            </h1>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:max-w-[460px]">
              <div className="card flex flex-col p-5">
                <h2 className="border-b border-line pb-3 text-[16px] font-normal text-ink">For Customers</h2>
                <p className="mt-3 flex-1 text-[14px]">
                  Post a job through us and we will find local tradesmen for you. Absolutely free of charge!
                </p>
                <Link href="/post-job" className="btn-outline mt-4 self-start">Post Your Job</Link>
              </div>
              <div className="card flex flex-col p-5">
                <h2 className="border-b border-line pb-3 text-[16px] font-normal text-ink">For Tradesmen</h2>
                <p className="mt-3 flex-1 text-[14px]">
                  Find more work from customers or collaboration offers from other tradesmen. Small monthly fee applies.
                </p>
                <Link href="/register-builder" className="btn-outline mt-4 self-start">Apply Today</Link>
              </div>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <h1 className="mb-4 text-[28px] leading-tight font-light text-ink lg:hidden">
              Welcome To
              <br />
              <span className="text-[34px]">Builders</span> Terminal
            </h1>
            <HeroBuilder className="mx-auto w-full max-w-[420px] drop-shadow-xl" />
          </div>
        </div>
      </section>

      {/* About */}
      <section className="bg-white py-16" id="about">
        <div className="container-bt">
          <h2 className="section-title">About Us</h2>
          <p className="section-sub">A place where leading customers &amp; experienced tradesmen are already in contact.</p>

          <div className="mt-12 grid items-center gap-10 md:grid-cols-2">
            <LaptopScene className="w-full rounded-[4px] shadow-card" />
            <div className="text-center">
              <h3 className="title-underline text-[26px] font-medium text-ink">Customers Post a Job for Free</h3>
              <p className="mt-4 text-[14px]">
                Whether you&apos;re looking for builders in London, plumbers in Putney, a new kitchen in Stratford or a
                carpenter in Clapham, take a moment to tell us a few details about your job. Then your work is done! We do
                all the running around so that you don&apos;t have to. Contacting local professionals takes a lot of time,
                so we do it for you.
              </p>
              <Link href="/post-job" className="btn-outline mt-5">Post Your Job</Link>
            </div>
          </div>

          <div className="mt-14 grid items-center gap-10 md:grid-cols-2">
            <div className="order-2 text-center md:order-1">
              <h3 className="title-underline text-[26px] font-medium text-ink">Local Expert Tradesmen</h3>
              <p className="mt-4 text-[14px]">
                There are plenty of jobs that may fit your availability, but finding them is easier said than done. So if
                you have 3 hours spare or a day free to travel 10 miles, your next job is waiting for you. Why not join us
                today? It&apos;s free for 14 days and then only costs £20/month, pay as you go, to receive unlimited enquiries.
              </p>
              <Link href="/register-builder" className="btn-outline mt-5">Apply Today</Link>
            </div>
            <TradesmanScene className="order-1 w-full rounded-[4px] shadow-card md:order-2" />
          </div>
        </div>
      </section>

      {/* Jobs for tradesmen */}
      <section className="bg-brand py-16 text-white">
        <div className="container-bt">
          <h2 className="text-center text-[32px] font-normal">Jobs For Tradesmen</h2>
          <p className="mt-2 text-center text-[14px] opacity-90">
            A place where leading customers &amp; experienced tradesmen are already in contact.
          </p>
          <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-1.5 text-[13px] sm:grid-cols-3 lg:grid-cols-4">
            {TRADE_LINKS.map((t) => (
              <li key={t.label}>
                <Link href={`/post-job?category=${t.categoryId}`} className="inline-flex items-center gap-1.5 hover:underline">
                  <Wrench className="h-3 w-3 shrink-0" /> {t.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Testimonials items={testimonials} />
    </main>
  );
}
