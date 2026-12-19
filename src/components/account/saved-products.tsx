"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/misc";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/product-grid";
import { useHydrated } from "@/hooks/use-hydrated";
import { useProductSummaries } from "@/hooks/use-product-summaries";
import { useWishlist } from "@/stores/wishlist";
import { useHistory } from "@/stores/history";

/** 찜 목록 / 최근 본 상품 공용 (브라우저 저장소 기반 → 로그인 연동 시 서버 동기화) */
export function SavedProducts({ kind }: { kind: "wishlist" | "recent" }) {
  const hydrated = useHydrated();
  const wish = useWishlist();
  const history = useHistory();
  const ids = hydrated ? (kind === "wishlist" ? wish.ids : history.viewed) : [];
  const { items, loading } = useProductSummaries(ids, hydrated);

  if (!hydrated || loading) return <ProductGridSkeleton count={8} />;
  if (!items.length)
    return (
      <EmptyState
        title={kind === "wishlist" ? "찜한 상품이 없습니다." : "최근 본 상품이 없습니다."}
        description={kind === "wishlist" ? "하트 아이콘을 눌러 관심 상품을 저장해 보세요." : "상품을 둘러보면 여기에 기록됩니다."}
        action={<Button asChild variant="outline"><Link href="/collections/best">베스트 상품 보기</Link></Button>}
      />
    );
  return (
    <>
      <div className="mb-5 flex items-center justify-between text-[13px]">
        <span className="text-charcoal">총 {items.length}개</span>
        <button onClick={() => (kind === "wishlist" ? wish.remove(ids) : history.clearViewed())} className="text-warmgrey underline">전체 삭제</button>
      </div>
      <ProductGrid products={items} />
    </>
  );
}
