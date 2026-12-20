"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import type { NavItem } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function MegaMenu({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  // 열린 메뉴는 연 시점의 경로와 함께 저장 → 페이지 이동 시 자동으로 닫힘
  const [openState, setOpenState] = useState<{ key: string; path: string } | null>(null);
  const open = openState?.path === pathname ? openState.key : null;
  const setOpen = (key: string | null) => setOpenState(key ? { key, path: pathname } : null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const enter = (key: string) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(key), 80);
  };
  const leave = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(null), 120);
  };

  const active = items.find((i) => i.key === open);

  return (
    <nav className="relative hidden lg:block" aria-label="주요 메뉴" onMouseLeave={leave}>
      <ul className="container-x flex h-12 items-center justify-center gap-10 xl:gap-14">
        {items.map((item) => {
          const current = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <li key={item.key} onMouseEnter={() => (item.columns ? enter(item.key) : leave())}>
              <Link
                href={item.href}
                onFocus={() => item.columns && setOpen(item.key)}
                aria-expanded={item.columns ? open === item.key : undefined}
                className={cn(
                  "relative inline-flex h-12 items-center text-[14px] font-semibold tracking-[0.04em] transition-colors",
                  item.accent ? "text-sale" : "text-ink",
                  "after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-ink after:opacity-0 after:transition-opacity hover:after:opacity-100",
                  (current || open === item.key) && "after:opacity-100",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>

      {active?.columns && (
        <div className="absolute inset-x-0 top-full border-t border-b border-line bg-white" onMouseEnter={() => enter(active.key)}>
          <div className={cn("container-x grid gap-12 py-9", active.feature ? "grid-cols-[1fr_240px]" : "grid-cols-1")}>
            <div className="grid grid-cols-4 gap-x-10 gap-y-8">
              {active.columns.map((col, i) => (
                <div key={`${col.title}-${i}`}>
                  {col.title ? (
                    <Link href={col.href} className="mb-4 block text-[13px] font-semibold tracking-wide hover:underline">{col.title}</Link>
                  ) : (
                    <span className="mb-4 block h-[19px]" />
                  )}
                  <ul className="space-y-2.5">
                    {col.links.map((l) => (
                      <li key={l.href + l.label}>
                        <Link href={l.href} className="text-[13px] text-charcoal hover:text-ink hover:underline">{l.label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {active.feature && (
              <Link href={active.feature.href} className="group block">
                <div className="relative aspect-square overflow-hidden bg-ivory">
                  <Image src={active.feature.image} alt="" fill sizes="240px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                </div>
                <p className="mt-3 text-[13px] font-medium group-hover:underline">{active.feature.title} →</p>
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
