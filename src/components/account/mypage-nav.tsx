"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/lib/auth/actions";

type Item = readonly [label: string, href: string];

export const MYPAGE_MENU: { group: string; items: Item[] }[] = [
  { group: "쇼핑", items: [["주문 내역 · 배송조회", "/mypage/orders"], ["찜 목록", "/wishlist"], ["최근 본 상품", "/recent"]] },
  { group: "활동", items: [["리뷰 관리", "/mypage/reviews"], ["상품 문의 내역", "/mypage/inquiries"], ["1:1 문의", "/cs/inquiry"]] },
  { group: "회원 정보", items: [["회원정보 수정", "/mypage/profile"], ["배송지 관리", "/mypage/addresses"]] },
];

export function MypageNav() {
  const pathname = usePathname();
  return (
    <>
      {/* 모바일: 가로 스크롤 탭 */}
      <ul className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-4 lg:hidden">
        {[["홈", "/mypage"] as Item, ...MYPAGE_MENU.flatMap((g) => g.items)].map(([label, href]) => (
          <li key={href} className="shrink-0">
            <Link href={href} className={cn("inline-flex h-9 items-center border px-3.5 text-[13px]", pathname === href ? "border-ink bg-ink text-white" : "border-line")}>{label}</Link>
          </li>
        ))}
        <li className="shrink-0"><form action={signOutAction}><button type="submit" className="inline-flex h-9 items-center border border-line px-3.5 text-[13px] text-warmgrey">로그아웃</button></form></li>
      </ul>
      {/* PC: 사이드바 */}
      <nav className="hidden lg:block" aria-label="마이페이지 메뉴">
        <Link href="/mypage" className="mb-8 block font-display text-2xl tracking-[0.1em]">MY PAGE</Link>
        {MYPAGE_MENU.map((g) => (
          <div key={g.group} className="mb-8">
            <p className="mb-3 text-[13px] font-semibold">{g.group}</p>
            <ul className="space-y-2.5">
              {g.items.map(([label, href]) => (
                <li key={href}><Link href={href} className={cn("text-[13px]", pathname.startsWith(href) ? "font-medium text-ink underline underline-offset-4" : "text-charcoal hover:text-ink")}>{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
        <form action={signOutAction}><button type="submit" className="text-[13px] text-warmgrey underline underline-offset-4 hover:text-ink">로그아웃</button></form>
      </nav>
    </>
  );
}
