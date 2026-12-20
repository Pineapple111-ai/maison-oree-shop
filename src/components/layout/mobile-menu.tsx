"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import type { NavigationData, NavItem } from "@/lib/navigation";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useUI } from "@/stores/ui";
import { normalize } from "@/lib/search/normalize";
import { cn } from "@/lib/utils";
import { useSignedIn } from "@/hooks/use-signed-in";
import { signOutAction } from "@/lib/auth/actions";

type Tab = "category" | "brand";

/**
 * 모바일 메뉴: [카테고리 | 브랜드] 탭
 * 카테고리: 1단계(NEW/BEST/MEN/WOMEN/상품군/SALE) → 2단계(상품군) → 3단계(세부 품목) 순서로 탐색
 */
export function MobileMenu({ nav }: { nav: NavigationData }) {
  const { menuOpen, setMenuOpen } = useUI();
  const [tab, setTab] = useState<Tab>("category");
  const [stack, setStack] = useState<NavItem | null>(null);
  const [brandQ, setBrandQ] = useState("");

  const brands = useMemo(() => {
    const q = normalize(brandQ);
    const list = q ? nav.brands.filter((b) => normalize(b.name).includes(q) || normalize(b.name_ko).includes(q)) : nav.brands;
    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }, [brandQ, nav.brands]);
  const popular = nav.brands.filter((b) => b.is_popular);

  const close = () => setMenuOpen(false);
  const signedIn = useSignedIn();

  return (
    <Sheet open={menuOpen} onOpenChange={(o) => { setMenuOpen(o); if (!o) setStack(null); }}>
      <SheetContent side="left" title="전체 메뉴" className="lg:hidden">
        <div className="flex h-14 shrink-0 items-center border-b border-line px-4">
          {stack ? (
            <button className="-ml-2 inline-flex items-center gap-1 text-[15px] font-medium" onClick={() => setStack(null)}>
              <ChevronLeft className="size-5" strokeWidth={1.5} /> {stack.label}
            </button>
          ) : (
            <span className="font-display text-lg tracking-[0.2em]">MENU</span>
          )}
        </div>

        {!stack && (
          <div className="grid shrink-0 grid-cols-2 border-b border-line text-sm">
            {(["category", "brand"] as Tab[]).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={cn("h-12 font-medium", tab === t ? "border-b-2 border-ink text-ink" : "text-warmgrey")}>
                {t === "category" ? "카테고리" : "브랜드"}
              </button>
            ))}
          </div>
        )}

        <div className="flex-1 overflow-y-auto overscroll-contain">
          {stack ? (
            <div className="pb-10">
              <Link href={stack.href} onClick={close} className="flex h-14 items-center justify-between border-b border-line px-5 text-[15px] font-semibold">
                {stack.label} 전체보기 <ChevronRight className="size-4 text-warmgrey" />
              </Link>
              {stack.columns?.map((col, i) => (
                <details key={i} className="group border-b border-line" open={i === 0}>
                  <summary className="flex h-13 cursor-pointer list-none items-center justify-between px-5 text-[15px] font-medium">
                    {col.title || "더보기"}
                    <ChevronRight className="size-4 text-warmgrey transition-transform group-open:rotate-90" />
                  </summary>
                  <ul className="grid grid-cols-2 gap-x-4 bg-ivory px-5 py-3">
                    <li className="col-span-2">
                      <Link href={col.href} onClick={close} className="block py-2 text-sm font-medium">전체</Link>
                    </li>
                    {col.links.map((l) => (
                      <li key={l.href + l.label}>
                        <Link href={l.href} onClick={close} className="block py-2 text-sm text-charcoal">{l.label}</Link>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          ) : tab === "category" ? (
            <ul className="pb-10">
              {nav.items.map((item) => (
                <li key={item.key} className="border-b border-line">
                  {item.columns ? (
                    <button onClick={() => setStack(item)} className="flex h-14 w-full items-center justify-between px-5 text-left">
                      <span className={cn("text-[15px] font-medium tracking-[0.08em]", item.accent && "text-sale")}>{item.label}</span>
                      <ChevronRight className="size-4 text-warmgrey" />
                    </button>
                  ) : (
                    <Link href={item.href} onClick={close} className={cn("flex h-14 items-center px-5 text-[15px] font-medium tracking-[0.08em]", item.accent && "text-sale")}>
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
              <li className="grid grid-cols-2 gap-px bg-line text-sm">
                {(signedIn
                  ? [["마이페이지", "/mypage"], ["주문 내역", "/mypage/orders"], ["최근 본 상품", "/recent"], ["고객센터", "/cs"]]
                  : [["로그인", "/login"], ["회원가입", "/signup"], ["마이페이지", "/mypage"], ["주문조회", "/order-lookup"], ["최근 본 상품", "/recent"], ["고객센터", "/cs"]]
                ).map(([l, h]) => (
                  <Link key={h} href={h} onClick={close} className="flex h-12 items-center bg-white px-5 text-charcoal">{l}</Link>
                ))}
                {signedIn && <form action={signOutAction} className="col-span-2 bg-white"><button type="submit" className="flex h-12 w-full items-center px-5 text-charcoal">로그아웃</button></form>}
              </li>
            </ul>
          ) : (
            <div className="pb-10">
              <div className="p-4">
                <div className="flex h-11 items-center gap-2 border border-line px-3">
                  <Search className="size-4 text-warmgrey" />
                  <input value={brandQ} onChange={(e) => setBrandQ(e.target.value)} placeholder="브랜드 검색 (한글/영문)" className="w-full text-[15px] outline-none" />
                </div>
              </div>
              {!brandQ && (
                <div className="px-4 pb-4">
                  <p className="mb-3 text-xs font-semibold tracking-wider text-warmgrey">인기 브랜드</p>
                  <div className="flex flex-wrap gap-2">
                    {popular.map((b) => (
                      <Link key={b.slug} href={`/brands/${b.slug}`} onClick={close} className="border border-line px-3 py-1.5 text-[13px]">{b.name}</Link>
                    ))}
                  </div>
                </div>
              )}
              <ul className="border-t border-line">
                {brands.map((b) => (
                  <li key={b.slug}>
                    <Link href={`/brands/${b.slug}`} onClick={close} className="flex items-center justify-between border-b border-line px-5 py-3.5">
                      <span>
                        <span className="block text-[15px]">{b.name}</span>
                        <span className="text-xs text-warmgrey">{b.name_ko}</span>
                      </span>
                      <span className="text-xs text-mute">{b.count}</span>
                    </Link>
                  </li>
                ))}
                {!brands.length && <li className="px-5 py-10 text-center text-sm text-warmgrey">검색 결과가 없습니다.</li>}
              </ul>
              <Link href="/brands" onClick={close} className="mx-4 mt-4 flex h-11 items-center justify-center border border-ink text-sm">전체 브랜드 보기</Link>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
