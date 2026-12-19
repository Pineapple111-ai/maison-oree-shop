import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-x py-24 text-center md:py-32">
      <p className="font-display text-6xl tracking-[0.1em]">404</p>
      <h1 className="mt-4 text-lg font-semibold">페이지를 찾을 수 없습니다</h1>
      <p className="mt-2 text-sm text-warmgrey">주소가 변경되었거나 판매가 종료된 상품일 수 있습니다.</p>
      <div className="mt-8 flex justify-center gap-2">
        <Button asChild variant="outline"><Link href="/search">상품 검색</Link></Button>
        <Button asChild><Link href="/">홈으로</Link></Button>
      </div>
    </div>
  );
}
