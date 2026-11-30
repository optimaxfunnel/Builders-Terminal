"use client";

import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

type T = { id: number; name: string; quote: string; rating: number };

function useItemsPerSlide() {
  const [n, setN] = useState(2);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const set = () => setN(mq.matches ? 2 : 1);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  return n;
}

export default function Testimonials({ items }: { items: T[] }) {
  const per = useItemsPerSlide();
  const slides: T[][] = [];
  for (let i = 0; i < items.length; i += per) slides.push(items.slice(i, i + per));
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    if (index >= count) setIndex(0);
  }, [count, index]);

  useEffect(() => {
    if (paused || count < 2) return;
    const t = setInterval(() => go(index + 1), 6000);
    return () => clearInterval(t);
  }, [index, paused, count, go]);

  if (!items.length) return null;

  return (
    <section className="bg-white py-16" aria-roledescription="carousel" aria-label="Customer testimonials">
      <div className="container-bt">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="text-[22px] font-medium uppercase text-ink">
            <span className="relative pb-1 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:bg-brand">Customer</span>{" "}
            Testimonials
          </h2>
          {count > 1 && (
            <div className="flex gap-2">
              <button aria-label="Previous testimonials" onClick={() => go(index - 1)} className="grid h-7 w-7 cursor-pointer place-items-center rounded-[3px] bg-[#ccc] text-white hover:bg-brand">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button aria-label="Next testimonials" onClick={() => go(index + 1)} className="grid h-7 w-7 cursor-pointer place-items-center rounded-[3px] bg-[#ccc] text-white hover:bg-brand">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        <div
          className="overflow-hidden"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current == null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
            touchX.current = null;
          }}
        >
          <div className="flex transition-transform duration-500" style={{ transform: `translateX(-${index * 100}%)` }}>
            {slides.map((slide, si) => (
              <div key={si} className="grid w-full shrink-0 gap-8 md:grid-cols-2" aria-hidden={si !== index}>
                {slide.map((t) => (
                  <figure key={t.id}>
                    <blockquote className="relative rounded-[4px] bg-brand px-6 py-5 text-[14px] italic leading-6 text-white after:absolute after:-bottom-2.5 after:left-10 after:h-5 after:w-5 after:rotate-45 after:bg-brand">
                      {t.quote}
                    </blockquote>
                    <figcaption className="mt-6 flex items-center gap-3 pl-4">
                      <span className="grid h-14 w-14 place-items-center rounded-full border-4 border-white bg-brand-light text-[18px] font-medium text-navy shadow-soft">
                        {t.name.split(" ").map((p) => p[0]).join("")}
                      </span>
                      <span>
                        <span className="block text-[12px] font-medium uppercase tracking-wide text-ink">{t.name}</span>
                        <span className="flex text-star" aria-label={`${t.rating} out of 5 stars`}>
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className="h-3.5 w-3.5" fill={i < t.rating ? "currentColor" : "none"} />
                          ))}
                        </span>
                      </span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            ))}
          </div>
        </div>

        {count > 1 && (
          <div className="mt-6 flex justify-center gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                aria-label={`Show testimonials ${i + 1}`}
                aria-current={i === index}
                onClick={() => go(i)}
                className={`h-2.5 w-2.5 cursor-pointer rounded-full ${i === index ? "bg-brand" : "bg-[#d6d6d6]"}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
