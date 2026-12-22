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
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = Math.ceil(items.length / per);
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
    <section className="bt-clients" aria-roledescription="carousel" aria-label="Customer testimonials">
      <div className="bt-container">
        <div className="bt-testi-head">
          <h2>Customer <b>Testimonials</b></h2>
          {count > 1 && (
            <div className="bt-arrows">
              <button type="button" aria-label="Previous testimonials" onClick={() => go(index - 1)}><ChevronLeft size={16} /></button>
              <button type="button" aria-label="Next testimonials" onClick={() => go(index + 1)}><ChevronRight size={16} /></button>
            </div>
          )}
        </div>

        <div
          className="bt-carousel"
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
          <div className="bt-track" style={{ transform: `translateX(-${index * 100}%)` }}>
            {items.map((t, i) => (
              <figure key={i} className="bt-slide" aria-hidden={Math.floor(i / per) !== index}>
                <blockquote className="bt-quote"><p>{t.quote}</p></blockquote>
                <figcaption className="bt-person">
                  <span className="bt-avatar" aria-hidden="true">{t.name.split(" ").map((p) => p[0]).join("")}</span>
                  <span className="bt-overview">
                    <b className="bt-person-name">{t.name}</b>
                    <span className="bt-stars" role="img" aria-label={`${t.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, s) => <Star key={s} className={s < t.rating ? "is-on" : ""} />)}
                    </span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {count > 1 && (
          <div className="bt-dots">
            {Array.from({ length: count }).map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Show testimonials ${i + 1}`}
                aria-current={i === index}
                className={i === index ? "is-active" : ""}
                onClick={() => go(i)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
