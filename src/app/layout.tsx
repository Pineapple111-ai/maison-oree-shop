import type { Metadata, Viewport } from "next";
import { Jost } from "next/font/google";
import { content } from "@/lib/data";
import { getNavigation } from "@/lib/navigation";
import { SITE_URL } from "@/lib/site";
import { Header } from "@/components/layout/header";
import { NoticeBar } from "@/components/layout/notice-bar";
import { Footer } from "@/components/layout/footer";
import { BottomNav } from "@/components/layout/bottom-nav";
import { FloatingButtons } from "@/components/layout/floating-buttons";
import { Toast } from "@/components/layout/toast";
import { ShopChrome } from "@/components/layout/shop-chrome";
import "./globals.css";

/** 영문 포인트 폰트: Jost (고딕 계열, Pretendard와 조화) */
const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["400", "500", "600", "800"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const s = await content.getSiteSettings();
  // 관리자 > 사이트 설정 > "링크 미리보기 · 탭 제목"에서 바꿀 수 있습니다. 비워 두면 아래 기본 문구를 씁니다.
  const title = s.seo?.title || `${s.site_name} | 프리미엄 패션 편집숍`;
  const description = s.seo?.description || `${s.site_name_ko} — 엄선된 프리미엄 브랜드의 의류, 가방, 신발, 액세서리를 만나보세요.`;
  const ogImage = s.seo?.og_image_url
    ? { url: s.seo.og_image_url }
    : { url: "/images/site/og-luxe.jpg", width: 1200, height: 630 };
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${s.site_name}` },
    description,
    applicationName: s.site_name,
    openGraph: { type: "website", siteName: s.site_name, locale: "ko_KR", images: [ogImage] },
    twitter: { card: "summary_large_image" },
    alternates: { canonical: "/" },
    formatDetection: { telephone: false },
    // 네이버 서치어드바이저 소유 확인 (HTML 태그 방식)
    verification: { other: { "naver-site-verification": "915c426383ab617324270ceb452dd4c077a1bcfa" } },
  };
}

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [settings, nav] = await Promise.all([content.getSiteSettings(), getNavigation()]);
  return (
    <html lang="ko" className={jost.variable}>
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        {/^#[0-9a-fA-F]{6}$/.test(settings.brand_color ?? "") && <style>{`:root{--brand-accent:${settings.brand_color}}`}</style>}
      </head>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[70] focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
          본문 바로가기
        </a>
        <ShopChrome>
          <NoticeBar items={nav.noticeBar} />
          <Header nav={nav} siteName={settings.site_name} logoUrl={settings.logo_url} />
        </ShopChrome>
        <main id="main" className="flex-1">{children}</main>
        <ShopChrome>
          <Footer settings={settings} />
          <BottomNav />
          <FloatingButtons />
        </ShopChrome>
        <Toast />
      </body>
    </html>
  );
}
