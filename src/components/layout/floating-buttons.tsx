"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, MessageCircle } from "lucide-react";

/** 우측 하단 고정 버튼: 1:1 문의 / 맨 위로 */
export function FloatingButtons() {
  const pathname = usePathname();
  if (/^\/(products\/|cart|checkout)/.test(pathname)) return null;
  return (
    <div className="fixed right-3 bottom-[72px] z-30 flex flex-col gap-2 lg:right-6 lg:bottom-8">
      <Link href="/cs/inquiry" aria-label="1:1 문의" className="inline-flex size-10 items-center justify-center rounded-full bg-ink lg:size-12 text-white shadow-lg transition-transform hover:scale-105">
        <MessageCircle className="size-5" strokeWidth={1.6} />
      </Link>
      <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="맨 위로" className="inline-flex size-10 items-center justify-center rounded-full border lg:size-12 border-line bg-white text-ink shadow-lg">
        <ArrowUp className="size-5" strokeWidth={1.6} />
      </button>
    </div>
  );
}
