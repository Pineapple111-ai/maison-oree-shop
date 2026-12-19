import type { Metadata } from "next";
import { MypageNav } from "@/components/account/mypage-nav";
import { DevNotice } from "@/components/ui/misc";

export const metadata: Metadata = { title: { default: "마이페이지", template: "%s | 마이페이지" }, robots: { index: false } };

export default function MypageLayout({ children }: LayoutProps<"/mypage">) {
  return (
    <div className="container-x py-8 md:py-12 lg:grid lg:grid-cols-[200px_1fr] lg:gap-16">
      <MypageNav />
      <div className="min-w-0">
        <DevNotice className="mb-6">로그인 연동 전이므로 개발용 샘플 회원 정보로 표시됩니다.</DevNotice>
        {children}
      </div>
    </div>
  );
}
