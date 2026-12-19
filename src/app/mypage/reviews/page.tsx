import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/misc";

export const metadata: Metadata = { title: "리뷰 관리" };

export default function ReviewsPage() {
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">리뷰 관리</h1>
      <div className="grid grid-cols-2 border-b border-ink text-center text-sm">
        <span className="border-b-2 border-ink pb-3 font-medium">작성 가능한 리뷰</span>
        <span className="pb-3 text-warmgrey">작성한 리뷰</span>
      </div>
      <EmptyState title="작성 가능한 리뷰가 없습니다." description="배송 완료된 상품에 리뷰를 작성할 수 있습니다." />
    </>
  );
}
