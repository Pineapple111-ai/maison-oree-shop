"use client";

import Link from "next/link";
import { useHistory } from "@/stores/history";
import { useHydrated } from "@/hooks/use-hydrated";
import { useProductSummaries } from "@/hooks/use-product-summaries";
import { ProductRail } from "./product-rail";

export function RecentlyViewedRail({ excludeId, title = "최근 본 상품", titleEn = "RECENTLY VIEWED", limit = 12 }: { excludeId?: string; title?: string; titleEn?: string; limit?: number }) {
  const hydrated = useHydrated();
  const viewed = useHistory((s) => s.viewed);
  const ids = hydrated ? viewed.filter((id) => id !== excludeId).slice(0, limit) : [];
  const { items } = useProductSummaries(ids, hydrated);
  if (!items.length) return null;
  return (
    <section className="container-x py-12 md:py-16">
      <div className="mb-6 flex items-end justify-between md:mb-8">
        <div>
          <p className="eyebrow mb-1.5">{titleEn}</p>
          <h2 className="text-lg font-semibold md:text-xl">{title}</h2>
        </div>
        <Link href="/recent" className="text-[13px] text-charcoal underline underline-offset-4">전체보기</Link>
      </div>
      <ProductRail products={items} />
    </section>
  );
}
