import type { Gender, ProductGroup, SortKey } from "@/types/models";
import type { ProductQuery } from "@/types/view";
import { PAGE_SIZE, SORT_OPTIONS } from "@/lib/constants";

/**
 * URL 쿼리 ↔ ProductQuery 변환 (서버·클라이언트 공용)
 * 예) ?gender=women&group=bags&brand=chanel,prada&color=black&price_min=500000&sort=price_asc&page=2
 */
export type RawSearchParams = Record<string, string | string[] | undefined>;

export const FILTER_KEYS = ["gender", "brand", "cat", "type", "group", "price_min", "price_max", "color", "size", "material", "instock", "sale"] as const;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const list = (v: string | string[] | undefined) => (first(v) ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const num = (v: string | string[] | undefined) => {
  const n = Number(first(v));
  return Number.isFinite(n) && n >= 0 && first(v) !== "" && first(v) != null ? n : undefined;
};

const GENDERS: Gender[] = ["men", "women", "unisex"];
const GROUPS: ProductGroup[] = ["clothing", "bags", "shoes", "accessories"];

export function parseProductQuery(sp: RawSearchParams): ProductQuery {
  const sort = first(sp.sort) as SortKey | undefined;
  const page = Math.max(1, Math.floor(num(sp.page) ?? 1));
  return {
    q: first(sp.q)?.slice(0, 80) || undefined,
    gender: list(sp.gender).filter((g): g is Gender => GENDERS.includes(g as Gender)),
    brand: list(sp.brand),
    category: first(sp.cat) || undefined,
    leaf: list(sp.type),
    group: list(sp.group).filter((g): g is ProductGroup => GROUPS.includes(g as ProductGroup)),
    priceMin: num(sp.price_min),
    priceMax: num(sp.price_max),
    color: list(sp.color),
    size: list(sp.size),
    material: list(sp.material),
    inStock: first(sp.instock) === "1",
    onSale: first(sp.sale) === "1",
    sort: SORT_OPTIONS.some((o) => o.value === sort) ? sort : "recommended",
    page,
    pageSize: PAGE_SIZE,
  };
}

/** 활성 필터 개수 */
export function countActiveFilters(sp: URLSearchParams, lockedKeys: string[] = []): number {
  let n = 0;
  for (const k of FILTER_KEYS) {
    if (lockedKeys.includes(k)) continue;
    const v = sp.get(k);
    if (!v) continue;
    n += k === "price_min" || k === "price_max" || k === "instock" || k === "sale" || k === "cat" ? 1 : v.split(",").length;
  }
  return n;
}
