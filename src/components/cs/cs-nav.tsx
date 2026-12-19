"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const MENU = [
  ["고객센터 홈", "/cs"], ["공지사항", "/cs/notices"], ["자주 묻는 질문", "/cs/faq"], ["1:1 문의", "/cs/inquiry"],
  ["배송 안내", "/cs/shipping"], ["교환 · 반품", "/cs/returns"], ["이용약관", "/terms"], ["개인정보처리방침", "/privacy"],
] as const;

export function CsNav() {
  const pathname = usePathname();
  const active = (h: string) => (h === "/cs" ? pathname === h : pathname.startsWith(h));
  return (
    <>
      <ul className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-4 lg:hidden">
        {MENU.map(([l, h]) => (
          <li key={h} className="shrink-0"><Link href={h} className={cn("inline-flex h-9 items-center border px-3.5 text-[13px]", active(h) ? "border-ink bg-ink text-white" : "border-line")}>{l}</Link></li>
        ))}
      </ul>
      <nav className="hidden lg:block" aria-label="고객센터 메뉴">
        <p className="mb-8 font-display text-2xl tracking-[0.1em]">CUSTOMER</p>
        <ul className="space-y-3">
          {MENU.map(([l, h]) => (
            <li key={h}><Link href={h} className={cn("text-[13px]", active(h) ? "font-medium underline underline-offset-4" : "text-charcoal hover:text-ink")}>{l}</Link></li>
          ))}
        </ul>
      </nav>
    </>
  );
}
