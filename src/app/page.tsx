import Image from "next/image";
import Link from "next/link";
import { CornerDownRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { TRADE_LINKS } from "@/data/categories";
import { LaptopScene, TradesmanScene } from "@/components/illustrations";
import Testimonials from "@/components/home/Testimonials";

/** The original hero wave (same path, two layers in two blues). */
const WAVE =
  "M-0.000,33.000 C-0.000,33.000 80.000,54.000 113.000,83.000 C146.000,112.000 147.000,152.000 183.000,174.000 C219.000,196.000 288.000,172.000 334.000,193.000 C380.000,214.000 379.000,282.000 427.000,317.000 C475.000,352.000 548.000,336.000 588.000,371.000 C628.000,406.000 614.000,483.000 647.000,513.000 C680.000,543.000 786.000,537.000 841.000,587.000 C896.000,637.000 885.000,739.000 932.000,776.000 C979.000,813.000 1026.000,796.000 1069.000,817.000 C1112.000,838.000 1135.000,865.000 1189.000,893.000 C1243.000,921.000 1433.000,970.000 1433.000,970.000 L1446.000,0.000 L-0.000,33.000 Z";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const testimonials = await prisma.testimonial.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true, quote: true, rating: true },
  });

  // The live carousel has three slides: the third repeats the first pair.
  const slides = testimonials.length === 4 ? [...testimonials, ...testimonials.slice(0, 2)] : testimonials;

  return (
    <main className="bt bt-home">
      <section className="bt-hero">
        <div className="bt-deco" aria-hidden="true">
          <div className="bt-deco-item bt-deco-1">
            <svg viewBox="0 0 1446 970" preserveAspectRatio="none"><path d={WAVE} /></svg>
          </div>
          <div className="bt-deco-item bt-deco-2">
            <svg viewBox="0 0 1446 970" preserveAspectRatio="none"><path d={WAVE} /></svg>
          </div>
        </div>
        <div className="bt-container bt-hero-grid">
          <div className="bt-hero-copy">
            <h1 className="bt-hero-title">Welcome To<br /><span className="bt-blue">Builders</span> Terminal</h1>
            <div className="bt-hero-cards">
              <div className="bt-hero-card">
                <h2>For Customers</h2>
                <p>Post a job through us and we will find local tradesmen for you. Absolutely free of charge!</p>
                <Link href="/post-job" className="bt-hero-btn">Post Your Job</Link>
              </div>
              <div className="bt-hero-card">
                <h2>For Tradesmen</h2>
                <p>Find more work from customers or collaboration offers from other tradesmen. Free to join, pay per lead.</p>
                <Link href="/register-builder" className="bt-hero-btn">Apply Today</Link>
              </div>
            </div>
          </div>
          <div className="bt-hero-media">
            <p className="bt-hero-title-m">Welcome To<br /><span className="bt-big">Builders</span> Terminal</p>
            <div className="bt-art bt-hero-img">
              <Image src="/images/hero-builder.png" alt="Smiling builder with a bucket and trowel behind a brick wall" width={304} height={278} priority unoptimized />
            </div>
          </div>
        </div>
      </section>

      <section className="bt-about">
        <div className="bt-container">
          <h2 className="bt-about-title">About Us</h2>
          <p className="bt-about-sub">A place where leading customers &amp; experienced tradesmen are already in contact.</p>
          <div className="bt-split">
            <div className="bt-art bt-about-img"><LaptopScene /></div>
            <div className="bt-split-text">
              <h3>Customers Post a Job for Free</h3>
              <p>
                Whether you’re looking for builders in London, plumbers in Putney, new kitchen in Stratford or Carpenter in
                Clapham. Take a moment to tell us and share a few details about your job – then your work is done! We do all
                the running around so that you don’t have to! Contacting local professionals is very time consuming, so we do
                it for you saving you hours of time.
              </p>
              <Link href="/post-job" className="bt-hero-btn bt-sm">Post Your Job</Link>
            </div>
          </div>
          <div className="bt-split bt-split-rev">
            <div className="bt-art bt-about-img"><TradesmanScene /></div>
            <div className="bt-split-text">
              <h3>Local Expert Tradesmen</h3>
              <p>
                There are plenty of jobs that may fit your availability. This is easier said than done. So if you have 3 hours
                spare or a day free to travel 10 miles, your next job is waiting for you. Why not join us today! It’s free to
                join, and you only pay for a lead when a customer shortlists you.
              </p>
              <Link href="/register-builder" className="bt-hero-btn bt-sm">Apply Today</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bt-band">
        <div className="bt-container">
          <h2>Jobs For Tradesmen</h2>
          <p>A place where leading customers &amp; experienced tradesmen are already in contact.</p>
          <ul className="bt-trades">
            {TRADE_LINKS.map((t, i) => (
              <li key={i}>
                <CornerDownRight className="bt-trade-ic" />
                <Link href={`/post-job?category=${t.categoryId}`}>{t.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Testimonials items={slides} />
    </main>
  );
}
