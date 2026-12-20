"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useHydrated } from "@/hooks/use-hydrated";

const KEY = "mo-notice-hide";
const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });

/** 상단 띠 배너 — 닫기 / 오늘 하루 보지 않기 */
export function NoticeBar({ items }: { items: { title: string; href: string | null }[] }) {
  const hydrated = useHydrated();
  const [i, setI] = useState(0);
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setI((v) => (v + 1) % items.length), 5000);
    return () => clearInterval(t);
  }, [items.length]);

  const hiddenToday = hydrated && localStorage.getItem(KEY) === today();
  if (!items.length || closed || hiddenToday) return null;
  const item = items[i];
  return (
    <div className="bg-ink text-white">
      <div className="container-x relative flex h-10 items-center justify-center text-center text-[12px] tracking-wide md:text-[13px]" aria-live="polite">
        {item.href ? <Link href={item.href} className="truncate px-16 hover:underline">{item.title}</Link> : <span className="truncate px-16">{item.title}</span>}
        <div className="absolute right-4 flex items-center gap-3 text-[11px] text-white/70 md:right-8">
          <button
            className="hidden hover:text-white md:inline"
            onClick={() => {
              localStorage.setItem(KEY, today());
              setClosed(true);
            }}
          >
            오늘 하루 보지 않기
          </button>
          <button onClick={() => setClosed(true)} aria-label="띠 배너 닫기" className="inline-flex size-6 items-center justify-center hover:text-white">
            <X className="size-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
