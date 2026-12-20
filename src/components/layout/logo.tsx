import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * 헤더 로고. 사이트 설정에 로고 이미지(logo_url)가 있으면 이미지를,
 * 없으면 쇼핑몰 이름을 굵은 고딕 글자 로고로 보여줍니다.
 */
export function Logo({ name, logoUrl, className }: { name: string; logoUrl?: string; className?: string }) {
  return (
    <Link
      href="/"
      className={cn("font-display text-[22px] leading-none font-extrabold tracking-[0.04em] whitespace-nowrap text-black uppercase md:text-[28px]", className)}
      aria-label={`${name} 홈`}
    >
      {logoUrl ? (
        <Image src={logoUrl} alt={name} width={360} height={90} priority unoptimized={logoUrl.startsWith("https://") || logoUrl.endsWith(".svg")} className="h-[26px] w-auto md:h-10" />
      ) : (
        name
      )}
    </Link>
  );
}
