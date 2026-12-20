"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes, ClipboardList, FolderTree, Home, Image as ImageIcon, LayoutDashboard, LogOut, Megaphone, Menu, MessageSquare, Settings, Sparkles, Star, Tags, Users, X, ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { title: "", items: [{ href: "/admin", label: "대시보드", icon: LayoutDashboard }] },
  { title: "상품", items: [
    { href: "/admin/products", label: "상품 관리", icon: Boxes },
    { href: "/admin/brands", label: "브랜드", icon: Tags },
    { href: "/admin/categories", label: "카테고리", icon: FolderTree },
  ] },
  { title: "화면 꾸미기", items: [
    { href: "/admin/banners", label: "배너", icon: ImageIcon },
    { href: "/admin/home", label: "메인 화면 구성", icon: Home },
    { href: "/admin/collections", label: "기획전", icon: Sparkles },
  ] },
  { title: "주문·고객", items: [
    { href: "/admin/orders", label: "주문 관리", icon: ClipboardList },
    { href: "/admin/members", label: "회원", icon: Users },
    { href: "/admin/reviews", label: "리뷰", icon: Star },
    { href: "/admin/inquiries", label: "문의", icon: MessageSquare },
  ] },
  { title: "운영", items: [
    { href: "/admin/notices", label: "공지·FAQ", icon: Megaphone },
    { href: "/admin/settings", label: "사이트 설정", icon: Settings },
  ] },
];

export function AdminShell({ children, adminName, signOut }: { children: React.ReactNode; adminName: string; signOut: () => Promise<void> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const nav = (
    <nav className="flex h-full flex-col">
      <div className="flex h-14 items-center justify-between border-b border-white/10 px-5">
        <Link href="/admin" className="font-display text-[15px] tracking-[0.2em]" onClick={() => setOpen(false)}>ADMIN</Link>
        <button type="button" className="md:hidden" onClick={() => setOpen(false)} aria-label="메뉴 닫기"><X className="size-5" /></button>
      </div>
      <div className="flex-1 overflow-y-auto py-3">
        {NAV.map((g) => (
          <div key={g.title} className="mb-2">
            {g.title && <p className="px-5 pt-2 pb-1 text-[11px] tracking-wide text-white/40">{g.title}</p>}
            {g.items.map((it) => (
              <Link
                key={it.href}
                href={it.href}
                onClick={() => setOpen(false)}
                className={cn("mx-2 flex h-10 items-center gap-3 px-3 text-[14px] text-white/75 hover:bg-white/10 hover:text-white", active(it.href) && "bg-white/15 text-white")}
              >
                <it.icon className="size-4" />
                {it.label}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="space-y-1 border-t border-white/10 p-3 text-[13px]">
        <a href="/" target="_blank" className="flex h-9 items-center gap-2 px-2 text-white/70 hover:text-white"><ExternalLink className="size-4" />쇼핑몰 보기</a>
        <form action={signOut}>
          <button className="flex h-9 w-full items-center gap-2 px-2 text-white/70 hover:text-white"><LogOut className="size-4" />로그아웃 <span className="ml-auto truncate text-[12px] text-white/40">{adminName}</span></button>
        </form>
      </div>
    </nav>
  );

  return (
    <div className="md:pl-60">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 bg-[#1b1a18] text-white md:block">{nav}</aside>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white px-4 md:hidden">
        <button type="button" onClick={() => setOpen(true)} aria-label="메뉴 열기"><Menu className="size-5" /></button>
        <span className="font-display text-[14px] tracking-[0.2em]">ADMIN</span>
        <span className="w-5" />
      </header>
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 animate-slide-in-left bg-[#1b1a18] text-white">{nav}</aside>
        </div>
      )}
      <main className="mx-auto max-w-[1280px] px-4 py-6 md:px-8 md:py-8">{children}</main>
    </div>
  );
}
