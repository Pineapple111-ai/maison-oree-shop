"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, LayoutGrid, Search, User } from "lucide-react";
import { useUI } from "@/stores/ui";
import { cn } from "@/lib/utils";

/** 모바일 하단 고정 내비게이션 */
export function BottomNav() {
  const pathname = usePathname();
  const { setMenuOpen, setSearchOpen } = useUI();
  // 상품 상세·장바구니·주문서는 하단 구매 바를 쓰므로 숨김
  if (/^\/(products\/|cart|checkout)/.test(pathname)) return null;

  const item = "flex flex-1 flex-col items-center justify-center gap-1 text-[10px] tracking-wide";
  return (
    <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white lg:hidden" aria-label="하단 메뉴">
      <div className="flex h-14">
        <Link href="/" className={cn(item, pathname === "/" ? "text-ink" : "text-warmgrey")}><Home className="size-5" strokeWidth={1.4} />홈</Link>
        <button onClick={() => setMenuOpen(true)} className={cn(item, "text-warmgrey")}><LayoutGrid className="size-5" strokeWidth={1.4} />카테고리</button>
        <button onClick={() => setSearchOpen(true)} className={cn(item, "text-warmgrey")}><Search className="size-5" strokeWidth={1.4} />검색</button>
        <Link href="/wishlist" className={cn(item, pathname.startsWith("/wishlist") ? "text-ink" : "text-warmgrey")}><Heart className="size-5" strokeWidth={1.4} />찜</Link>
        <Link href="/mypage" className={cn(item, pathname.startsWith("/mypage") ? "text-ink" : "text-warmgrey")}><User className="size-5" strokeWidth={1.4} />마이</Link>
      </div>
    </nav>
  );
}
