"use client";

import { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { Banner } from "@/types/models";
import { cn } from "@/lib/utils";

/** 메인 비주얼 슬라이드 — 6초 자동 전환, 일시정지 가능, 스와이프 지원 */
export function Hero({ banners }: { banners: Banner[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touchX, setTouchX] = useState<number | null>(null);
  const n = banners.length;

  useEffect(() => {
    if (paused || n < 2) return;
    const t = setTimeout(() => setI((v) => (v + 1) % n), 6000);
    return () => clearTimeout(t);
  }, [i, paused, n]);

  if (!n) return null;
  const go = (d: number) => setI((v) => (v + d + n) % n);

  return (
    <section
      className="relative h-[58svh] max-h-[520px] min-h-[380px] overflow-hidden bg-ivory md:h-[520px] md:max-h-none"
      aria-roledescription="carousel"
      aria-label="메인 배너"
      onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX == null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        setTouchX(null);
      }}
    >
      {banners.map((b, idx) => (
        <div key={b.id} aria-hidden={idx !== i} className={cn("absolute inset-0 transition-opacity duration-700", idx === i ? "opacity-100" : "pointer-events-none opacity-0")}>
          {b.image_url && <HeroImage desktop={b.image_url} mobile={b.mobile_image_url} priority={idx === 0} />}
          <div className={cn("absolute inset-0 flex items-end md:items-center", b.theme === "dark" ? "text-white" : "text-ink")}>
            <div className="container-x pb-16 md:pb-0">
              <div className="max-w-lg">
                {b.eyebrow && <p className="hidden font-display text-[13px] tracking-[0.3em] opacity-80 md:block">{b.eyebrow}</p>}
                <h2 className="mt-3 font-display text-[36px] leading-[1.05] font-medium md:text-6xl">{b.title}</h2>
                {b.subtitle && <p className="mt-4 text-sm opacity-85 md:text-base">{b.subtitle}</p>}
                {b.link_url && b.cta_label && (
                  <Link
                    href={b.link_url}
                    tabIndex={idx === i ? 0 : -1}
                    className={cn("mt-8 inline-flex h-11 items-center border px-7 text-[13px] tracking-wider transition-colors", b.theme === "dark" ? "border-white hover:bg-white hover:text-ink" : "border-ink hover:bg-ink hover:text-white")}
                  >
                    {b.cta_label}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}

      {n > 1 && (
        <div className={cn("absolute right-4 bottom-6 flex items-center gap-3 text-xs md:right-12 md:bottom-10", banners[i].theme === "dark" ? "text-white" : "text-ink")}>
          <span className="tabular-nums">{String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
          <button onClick={() => go(-1)} aria-label="이전 배너" className="inline-flex size-8 items-center justify-center"><ChevronLeft className="size-4" /></button>
          <button onClick={() => setPaused((p) => !p)} aria-label={paused ? "자동 재생" : "일시정지"} className="inline-flex size-8 items-center justify-center">
            {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
          </button>
          <button onClick={() => go(1)} aria-label="다음 배너" className="inline-flex size-8 items-center justify-center"><ChevronRight className="size-4" /></button>
        </div>
      )}
    </section>
  );
}

/** 모바일/PC 다른 이미지 (Art Direction) */
function HeroImage({ desktop, mobile, priority }: { desktop: string; mobile: string | null; priority: boolean }) {
  const common = { alt: "", sizes: "100vw", priority };
  const { props: { srcSet: d, ...rest } } = getImageProps({ ...common, src: desktop, width: 1920, height: 900, quality: 80 });
  const m = mobile ? getImageProps({ ...common, src: mobile, width: 900, height: 1200, quality: 75 }).props.srcSet : undefined;
  return (
    <picture>
      {m && <source media="(max-width: 767px)" srcSet={m} />}
      <source media="(min-width: 768px)" srcSet={d} />
      {/* eslint-disable-next-line jsx-a11y/alt-text */}
      <img {...rest} className="absolute inset-0 h-full w-full object-cover" />
    </picture>
  );
}
