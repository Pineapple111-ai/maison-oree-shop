import type { Metadata } from "next";
import Link from "next/link";
import { getCustomer } from "@/lib/auth/customer";
import { findDeliveredItem, getMyReview } from "@/lib/reviews/my";
import { EmptyState } from "@/components/ui/misc";
import { ReviewForm } from "@/components/account/review-form";

export const metadata: Metadata = { title: "리뷰 쓰기" };

export default async function WriteReviewPage({ searchParams }: PageProps<"/mypage/reviews/write">) {
  const sp = await searchParams;
  const productId = typeof sp.product === "string" ? sp.product : "";
  const user = await getCustomer();
  const item = user && productId ? await findDeliveredItem(user.id, productId) : null;
  if (!user || !item) {
    return (
      <EmptyState
        title="이 상품은 리뷰를 쓸 수 없습니다."
        description="배송 완료된 주문의 상품만 리뷰를 쓸 수 있습니다."
        action={<Link href="/mypage/reviews" className="text-[13px] underline underline-offset-4">리뷰 관리로 돌아가기</Link>}
      />
    );
  }
  const existing = await getMyReview(user.id, productId);
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">{existing ? "리뷰 수정" : "리뷰 쓰기"}</h1>
      <div className="mb-6 border-y border-line py-4 text-sm">
        <p className="text-xs text-warmgrey">{item.brand_name}</p>
        <p>{item.product_name}</p>
        {item.option_label && <p className="mt-0.5 text-xs text-mute">{item.option_label}</p>}
      </div>
      <ReviewForm productId={productId} initial={existing ? { rating: existing.rating, body: existing.body } : null} />
    </>
  );
}
