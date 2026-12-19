"use client";

import { useEffect, useState } from "react";
import type { ProductSummary } from "@/types/view";

/** ID 목록 → 상품 카드 데이터 (입력 순서 유지) */
export function useProductSummaries(ids: string[], enabled = true) {
  const key = ids.join(",");
  const [state, setState] = useState<{ key: string; items: ProductSummary[] } | null>(null);

  useEffect(() => {
    if (!enabled || !key) return;
    const ctrl = new AbortController();
    fetch(`/api/products?ids=${encodeURIComponent(key)}`, { signal: ctrl.signal })
      .then((r) => r.json() as Promise<{ items: ProductSummary[] }>)
      .then(({ items }) => {
        const map = new Map(items.map((i) => [i.id, i]));
        setState({ key, items: key.split(",").map((id) => map.get(id)).filter((x): x is ProductSummary => Boolean(x)) });
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [key, enabled]);

  if (!key) return { items: [] as ProductSummary[], loading: false };
  return { items: state?.key === key ? state.items : [], loading: enabled && state?.key !== key };
}
