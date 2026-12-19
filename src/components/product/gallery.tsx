"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { Dialog as D } from "radix-ui";
import type { ProductImage } from "@/types/models";
import { cn } from "@/lib/utils";

/**
 * 상품 이미지 갤러리
 * - 모바일: 가로 스와이프 (scroll-snap) + 인디케이터
 * - PC: 썸네일 + 메인 이미지, 호버 확대
 * - 전체화면 보기 (탭하여 2배 확대)
 */
export function Gallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [full, setFull] = useState(false);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const onScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  const go = (i: number) => {
    const n = (i + images.length) % images.length;
    setIndex(n);
    trackRef.current?.scrollTo({ left: n * (trackRef.current?.clientWidth ?? 0), behavior: "smooth" });
  };

  const current = images[index] ?? images[0];
  if (!current) return <div className="aspect-[4/5] bg-ivory" />;

  return (
    <div className="lg:grid lg:grid-cols-[72px_1fr] lg:gap-4">
      {/* PC 썸네일 */}
      <ul className="hidden max-h-[calc(100dvh-200px)] flex-col gap-2 overflow-y-auto lg:flex">
        {images.map((img, i) => (
          <li key={img.id}>
            <button onClick={() => setIndex(i)} aria-label={`${i + 1}번째 이미지`} className={cn("relative block aspect-[4/5] w-full bg-ivory", i === index ? "outline outline-1 outline-ink" : "opacity-70 hover:opacity-100")}>
              <Image src={img.url} alt="" fill sizes="72px" className="object-cover" />
            </button>
          </li>
        ))}
      </ul>

      {/* 모바일 스와이프 */}
      <div className="relative -mx-4 md:mx-0 lg:hidden">
        <div ref={trackRef} onScroll={onScroll} className="scrollbar-none flex snap-x snap-mandatory overflow-x-auto">
          {images.map((img, i) => (
            <button key={img.id} onClick={() => setFull(true)} className="relative aspect-[4/5] w-full shrink-0 snap-center bg-ivory" aria-label="전체화면으로 보기">
              <Image src={img.url} alt={img.alt || name} fill priority={i === 0} sizes="100vw" className="object-cover" />
            </button>
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5" aria-hidden>
          {images.map((img, i) => (
            <span key={img.id} className={cn("h-[2px] w-5 transition-colors", i === index ? "bg-ink" : "bg-ink/20")} />
          ))}
        </div>
      </div>

      {/* PC 메인 */}
      <div className="relative hidden lg:block">
        <div
          className="relative aspect-[4/5] cursor-zoom-in overflow-hidden bg-ivory"
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
          }}
          onMouseLeave={() => setZoom(null)}
          onClick={() => setFull(true)}
        >
          <Image
            src={current.url}
            alt={current.alt || name}
            fill
            priority
            sizes="(min-width:1280px) 50vw, 60vw"
            className="object-cover transition-transform duration-200"
            style={zoom ? { transform: "scale(1.8)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
          />
        </div>
        <button onClick={() => go(index - 1)} aria-label="이전 이미지" className="absolute top-1/2 left-3 inline-flex size-10 -translate-y-1/2 items-center justify-center bg-white/80"><ChevronLeft className="size-4" /></button>
        <button onClick={() => go(index + 1)} aria-label="다음 이미지" className="absolute top-1/2 right-3 inline-flex size-10 -translate-y-1/2 items-center justify-center bg-white/80"><ChevronRight className="size-4" /></button>
        <button onClick={() => setFull(true)} aria-label="전체화면" className="absolute right-3 bottom-3 inline-flex size-10 items-center justify-center bg-white/80"><Expand className="size-4" /></button>
      </div>

      {full && <Lightbox onClose={() => setFull(false)} images={images} start={index} name={name} />}
    </div>
  );
}

function Lightbox({ onClose, images, start, name }: { onClose: () => void; images: ProductImage[]; start: number; name: string }) {
  const [i, setI] = useState(start);
  const [zoomed, setZoomed] = useState(false);
  const img = images[i];
  return (
    <D.Root open onOpenChange={(o) => !o && onClose()}>
      <D.Portal>
        <D.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-[60] flex flex-col bg-white focus:outline-none"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") setI((v) => (v + 1) % images.length);
            if (e.key === "ArrowLeft") setI((v) => (v - 1 + images.length) % images.length);
          }}
        >
          <D.Title className="sr-only">{name} 이미지 전체화면</D.Title>
          <div className="flex h-14 shrink-0 items-center justify-between px-4">
            <span className="text-sm text-warmgrey">{i + 1} / {images.length}</span>
            <D.Close className="inline-flex size-10 items-center justify-center" aria-label="닫기"><X className="size-6" strokeWidth={1.3} /></D.Close>
          </div>
          <div className={cn("relative flex-1 overflow-auto", zoomed ? "cursor-zoom-out" : "cursor-zoom-in")} onClick={() => setZoomed((z) => !z)}>
            {img && (
              <div className={cn("relative mx-auto h-full", zoomed ? "aspect-[4/5] h-[200%]" : "aspect-[4/5] max-w-full")}>
                <Image src={img.url} alt={img.alt || name} fill sizes="100vw" quality={90} className="object-contain" />
              </div>
            )}
          </div>
          <div className="flex shrink-0 items-center justify-center gap-6 py-4">
            <button onClick={() => { setI((v) => (v - 1 + images.length) % images.length); setZoomed(false); }} aria-label="이전" className="inline-flex size-11 items-center justify-center border border-line"><ChevronLeft className="size-5" /></button>
            <button onClick={() => { setI((v) => (v + 1) % images.length); setZoomed(false); }} aria-label="다음" className="inline-flex size-11 items-center justify-center border border-line"><ChevronRight className="size-5" /></button>
          </div>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
