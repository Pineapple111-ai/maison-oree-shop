"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import type { NavigationData } from "@/lib/navigation";
import { useCart } from "@/stores/cart";
import { useWishlist } from "@/stores/wishlist";
import { useUI } from "@/stores/ui";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { MegaMenu } from "./mega-menu";
import { MobileMenu } from "./mobile-menu";
import { SearchOverlay } from "./search-overlay";

function CountBadge({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span className="absolute -top-1 -right-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-champagne px-1 text-[10px] leading-none font-semibold text-white">
      {n > 99 ? "99+" : n}
    </span>
  );
}

export function Header({ nav, siteName }: { nav: NavigationData; siteName: string }) {
  const hydrated = useHydrated();
  const cartCount = useCart((s) => s.lines.length);
  const wishCount = useWishlist((s) => s.ids.length);
  const { setSearchOpen, setMenuOpen } = useUI();
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);

  // 스크롤 다운 시 모바일 헤더 숨김(공간 확보), 업 시 노출
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 160 && y > last);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname, setMenuOpen, setSearchOpen]);

  return (
    <>
      {/* PC 유틸리티 바 */}
      <div className="hidden border-b border-line lg:block">
        <div className="container-x flex h-9 items-center justify-end gap-5 text-xs text-charcoal">
          <Link href="/login" className="hover:text-ink">로그인</Link>
          <Link href="/signup" className="hover:text-ink">회원가입</Link>
          <Link href="/mypage" className="hover:text-ink">마이페이지</Link>
          <Link href="/order-lookup" className="hover:text-ink">주문조회</Link>
          <Link href="/cs" className="hover:text-ink">고객센터</Link>
        </div>
      </div>

      <header className={cn("sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur transition-transform duration-200 lg:translate-y-0", hidden && "-translate-y-full")}>
        <div className="container-x grid h-14 grid-cols-[1fr_auto_1fr] items-center lg:h-20">
          {/* 좌측 */}
          <div className="flex items-center gap-1">
            <button className="-ml-2 inline-flex size-10 items-center justify-center lg:hidden" aria-label="메뉴 열기" onClick={() => setMenuOpen(true)}>
              <Menu className="size-[22px]" strokeWidth={1.4} />
            </button>
            <button
              onClick={() => setSearchOpen(true)}
              className="hidden h-10 w-full max-w-[300px] items-center gap-2 border-b border-ink/70 text-left text-sm text-mute lg:flex"
              aria-label="상품 검색 열기"
            >
              <Search className="size-4 text-ink" strokeWidth={1.5} />
              브랜드, 상품명, 상품코드 검색
            </button>
          </div>

          <Logo name={siteName} />

          {/* 우측 */}
          <div className="flex items-center justify-end gap-0.5 lg:gap-2">
            <button className="inline-flex size-10 items-center justify-center lg:hidden" aria-label="검색" onClick={() => setSearchOpen(true)}>
              <Search className="size-[21px]" strokeWidth={1.4} />
            </button>
            <Link href="/mypage" className="hidden size-10 items-center justify-center lg:inline-flex" aria-label="마이페이지">
              <User className="size-[21px]" strokeWidth={1.4} />
            </Link>
            <Link href="/wishlist" className="relative hidden size-10 items-center justify-center lg:inline-flex" aria-label={`찜 목록 ${hydrated ? wishCount : 0}개`}>
              <span className="relative"><Heart className="size-[21px]" strokeWidth={1.4} />{hydrated && <CountBadge n={wishCount} />}</span>
            </Link>
            <Link href="/cart" className="relative inline-flex size-10 items-center justify-center" aria-label={`장바구니 ${hydrated ? cartCount : 0}개`}>
              <span className="relative"><ShoppingBag className="size-[21px]" strokeWidth={1.4} />{hydrated && <CountBadge n={cartCount} />}</span>
            </Link>
          </div>
        </div>

        <MegaMenu items={nav.items} />
      </header>

      <MobileMenu nav={nav} />
      <SearchOverlay popularKeywords={nav.popularKeywords} />
    </>
  );
}
