"use client";

import { useState } from "react";
import type { ProductSummary } from "@/types/view";
import { ProductGrid } from "@/components/product/product-grid";

/** 메인 '전체 상품' — 더보기 버튼으로 16개씩 이어서 불러옵니다 */
export function AllProducts({ initial, total, totalPages, pageSize }: { initial: ProductSummary[]; total: number; totalPages: number; pageSize: number }) {
  const [items, setItems] = useState(initial);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const loadMore = async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/products/feed?page=${page + 1}&size=${pageSize}`);
      if (!res.ok) throw new Error(String(res.status));
      const data: { items: ProductSummary[]; page: number } = await res.json();
      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...data.items.filter((p) => !seen.has(p.id))];
      });
      setPage(data.page);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <p className="mb-4 text-[12px] text-warmgrey md:text-[13px]">
        총 <b className="font-semibold text-ink">{total.toLocaleString("ko-KR")}</b>개 상품
      </p>
      <ProductGrid products={items} dense />
      {page < totalPages && (
        <div className="mt-10 flex flex-col items-center gap-2 md:mt-14">
          <button
            onClick={loadMore}
            disabled={loading}
            className="inline-flex h-12 w-full max-w-[360px] items-center justify-center border border-ink text-[13px] font-medium tracking-wide transition-colors hover:bg-ink hover:text-white disabled:opacity-60"
          >
            {loading ? "불러오는 중…" : <>상품 더보기 <span className="ml-1.5 text-warmgrey tabular-nums">({page}/{totalPages})</span></>}
          </button>
          {error && <p className="text-[12px] text-sale">상품을 불러오지 못했습니다. 다시 시도해 주세요.</p>}
        </div>
      )}
    </>
  );
}
