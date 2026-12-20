import type { Metadata } from "next";
import { MypageNav } from "@/components/account/mypage-nav";

export const metadata: Metadata = { title: { default: "마이페이지", template: "%s | 마이페이지" }, robots: { index: false } };

export default function MypageLayout({ children }: LayoutProps<"/mypage">) {
  return (
    <div className="container-x py-8 md:py-12 lg:grid lg:grid-cols-[200px_1fr] lg:gap-16">
      <MypageNav />
      <div className="min-w-0">
        {children}
      </div>
    </div>
  );
}
