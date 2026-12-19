"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { Banner } from "@/types/models";
import { cn } from "@/lib/utils";

const GAP = 12;

/**
 * 메인 이벤트 배너 — PC 2장, 모바일 1장씩 노출되는 카드형 슬라이드.
 * 문구는 모두 배너 데이터(관리자에서 수정)이며 이미지는 배경 사진만 사용합니다.
 */
export function Hero({ banners }: { banners: Banner[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [maxIndex, setMaxIndex] = useState(Math.max(0, banners.length - 1));
  const [paused, setPaused] = useState(false);

  const metrics = useCallback(() => {
    const el = listRef.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return null;
    const step = card.offsetWidth + GAP;
    return { el, step, max: Math.max(0, Math.round((el.scrollWidth - el.clientWidth) / step)) };
  }, []);

  const goTo = useCallback(
    (target: number) => {
      const m = metrics();
      if (!m) return;
      const next = target > m.max ? 0 : target < 0 ? m.max : target;
      m.el.scrollTo({ left: next * m.step, behavior: "smooth" });
    },
    [metrics],
  );

  const onScroll = () => {
    const m = metrics();
    if (!m) return;
    setIndex(Math.min(m.max, Math.round(m.el.scrollLeft / m.step)));
    setMaxIndex(m.max);
  };

  // 화면 크기에 따라 (PC 2장 / 모바일 1장) 마지막 위치가 달라지므로 크기 변화 시 다시 계산
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const m = metrics();
      if (!m) return;
      setMaxIndex(m.max);
      setIndex(Math.min(m.max, Math.round(m.el.scrollLeft / m.step)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [metrics]);

  useEffect(() => {
    if (paused || banners.length < 2) return;
    const t = setInterval(() => {
      const m = metrics();
      if (!m) return;
      goTo(Math.round(m.el.scrollLeft / m.step) + 1);
    }, 5000);
    return () => clearInterval(t);
  }, [paused, banners.length, goTo, metrics]);

  if (!banners.length) return null;

  return (
    <section className="container-x pt-4 md:pt-6" aria-roledescription="carousel" aria-label="이벤트 배너">
      <ul
        ref={listRef}
        onScroll={onScroll}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="scrollbar-none -mx-4 flex snap-x snap-mandatory overflow-x-auto scroll-px-4 px-4 md:mx-0 md:scroll-px-0 md:px-0"
        style={{ gap: GAP }}
      >
        {banners.map((b, i) => (
          <li key={b.id} className="w-[88%] shrink-0 snap-start md:w-[calc(50%-6px)]" aria-roledescription="slide" aria-label={`${i + 1} / ${banners.length}`}>
            <EventCard banner={b} priority={i < 2} />
          </li>
        ))}
      </ul>

      {banners.length > 1 && (
        <div className="mt-3 flex items-center justify-between gap-4">
          <div className="flex flex-1 gap-1" aria-hidden>
            {Array.from({ length: maxIndex + 1 }, (_, i) => (
              <span key={i} className={cn("h-[2px] flex-1 transition-colors", i === index ? "bg-ink" : "bg-line")} />
            ))}
          </div>
          <div className="flex items-center gap-1 text-xs text-charcoal">
            <span className="mr-1 tabular-nums">
              {index + 1} / {maxIndex + 1}
            </span>
            <button onClick={() => goTo(index - 1)} aria-label="이전 배너" className="inline-flex size-8 items-center justify-center border border-line bg-white hover:border-ink">
              <ChevronLeft className="size-4" />
            </button>
            <button onClick={() => setPaused((p) => !p)} aria-label={paused ? "자동 재생" : "일시정지"} className="hidden size-8 items-center justify-center border border-line bg-white hover:border-ink md:inline-flex">
              {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
            </button>
            <button onClick={() => goTo(index + 1)} aria-label="다음 배너" className="inline-flex size-8 items-center justify-center border border-line bg-white hover:border-ink">
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function EventCard({ banner: b, priority }: { banner: Banner; priority: boolean }) {
  const dark = b.theme === "dark";
  const body = (
    <div
      className={cn("relative grid h-[420px] grid-rows-[auto_1fr] overflow-hidden md:h-[380px] md:grid-cols-[1.15fr_1fr] md:grid-rows-1", dark ? "text-white" : "text-ink")}
      style={{ backgroundColor: b.bg_color ?? "#EFEAE1" }}
    >
      <div className="relative z-10 flex flex-col p-6 md:justify-between md:p-9">
        <div>
          {b.eyebrow && <p className="font-display text-[11px] font-medium tracking-[0.24em] opacity-70 md:text-[12px]">{b.eyebrow}</p>}
          <h2 className="mt-2.5 text-[24px] leading-[1.25] font-bold tracking-tight whitespace-pre-line md:mt-4 md:text-[32px]">{b.title}</h2>
          {b.subtitle && <p className="mt-2 text-[13px] opacity-80 md:mt-3 md:text-[15px]">{b.subtitle}</p>}
        </div>
        <div className="mt-4 md:mt-0">
          {b.cta_label && (
            <span className={cn("inline-flex h-9 items-center gap-1.5 px-4 text-[12px] font-semibold md:h-10 md:text-[13px]", dark ? "bg-white text-ink" : "bg-ink text-white")}>
              {b.cta_label}
              <ArrowRight className="size-3.5" />
            </span>
          )}
          {b.note && <p className="mt-3 text-[11px] opacity-60 md:text-[12px]">{b.note}</p>}
        </div>
      </div>
      {b.image_url && (
        <div className="relative min-h-0">
          <Image src={b.image_url} alt="" fill priority={priority} sizes="(min-width:768px) 22vw, 88vw" className="object-cover" />
        </div>
      )}
    </div>
  );
  return b.link_url ? (
    <Link href={b.link_url} className="group block" aria-label={`${b.title.replace(/\n/g, " ")} — ${b.cta_label ?? "자세히 보기"}`}>
      {body}
    </Link>
  ) : (
    body
  );
}
