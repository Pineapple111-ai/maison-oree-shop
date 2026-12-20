"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import type { NavigationData } from "@/lib/navigation";
import { useCart } from "@/stores/cart";
import { useWishlist } from "@/stores/wishlist";
import { useUI } from "@/stores/ui";
import { useHydrated } from "@/hooks/use-hydrated";
import { useSignedIn } from "@/hooks/use-signed-in";
import { signOutAction } from "@/lib/auth/actions";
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

export function Header({ nav, siteName, logoUrl }: { nav: NavigationData; siteName: string; logoUrl?: string }) {
  const hydrated = useHydrated();
  const signedIn = useSignedIn();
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
        <div className="container-x flex h-9 items-center justify-end gap-5 text-[12px] text-charcoal">
          {signedIn ? (
            <>
              <form action={signOutAction}><button type="submit" className="hover:text-ink">로그아웃</button></form>
              <Link href="/mypage" className="hover:text-ink">마이페이지</Link>
              <Link href="/mypage/orders" className="hover:text-ink">주문조회</Link>
            </>
          ) : (
            <>
              <Link href="/signup" className="hover:text-ink">회원가입</Link>
              <Link href="/login" className="hover:text-ink">로그인</Link>
              <Link href="/order-lookup" className="hover:text-ink">주문조회</Link>
            </>
          )}
          <Link href="/recent" className="hover:text-ink">최근본상품</Link>
          <div className="group relative">
            <Link href="/cs" className="inline-flex h-9 items-center gap-0.5 hover:text-ink">
              고객센터 <ChevronDown className="size-3" />
            </Link>
            <ul className="invisible absolute top-full right-0 z-50 w-32 border border-line bg-white py-2 opacity-0 shadow-sm transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              {[["공지사항", "/cs/notices"], ["자주 묻는 질문", "/cs/faq"], ["1:1 문의", "/cs/inquiry"], ["리뷰 게시판", "/reviews"]].map(([l, h]) => (
                <li key={h}><Link href={h} className="block px-4 py-1.5 hover:bg-ivory">{l}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <header className={cn("sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur transition-transform duration-200 lg:translate-y-0", hidden && "-translate-y-full")}>
        <div className="container-x grid h-14 grid-cols-[1fr_auto_1fr] items-center lg:h-[88px]">
          <div className="flex items-center">
            <button className="-ml-2 inline-flex size-10 items-center justify-center lg:hidden" aria-label="메뉴 열기" onClick={() => setMenuOpen(true)}>
              <Menu className="size-[22px]" strokeWidth={1.4} />
            </button>
          </div>

          <Logo name={siteName} logoUrl={logoUrl} className="text-[20px] md:text-[30px]" />

          <div className="flex items-center justify-end gap-0.5 lg:gap-3">
            <button className="inline-flex size-10 items-center justify-center" aria-label="검색" onClick={() => setSearchOpen(true)}>
              <Search className="size-[21px]" strokeWidth={1.4} />
            </button>
            <Link href="/mypage" className="hidden size-10 items-center justify-center lg:inline-flex" aria-label="마이쇼핑">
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

        <div className="hidden border-t border-line lg:block"><MegaMenu items={nav.items} /></div>
      </header>

      <MobileMenu nav={nav} />
      <SearchOverlay popularKeywords={nav.popularKeywords} />
    </>
  );
}
