"use client";
import { usePathname } from "next/navigation";

/** 관리자(/admin) 화면에서는 쇼핑몰 헤더·푸터를 숨깁니다 */
export function ShopChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return <>{children}</>;
}
