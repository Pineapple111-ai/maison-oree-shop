import "server-only";
import { unstable_cache } from "next/cache";
import type { Product } from "@/types/models";
import { createAdminClient } from "@/lib/supabase/admin";
import type { CatalogData } from "../core/catalog";

/** 관리자 화면에서 저장하면 이 태그를 무효화합니다 (src/lib/admin/revalidate.ts) */
export const SHOP_CACHE_TAG = "shop";

/** PostgREST 는 한 번에 최대 1,000행 — 페이지 단위로 모두 읽습니다 */
async function selectAll<T>(table: string, order: string): Promise<T[]> {
  const db = createAdminClient();
  const out: T[] = [];
  const size = 1000;
  for (let from = 0; ; from += size) {
    const { data, error } = await db.from(table).select("*").order(order, { ascending: true }).range(from, from + size - 1);
    if (error) throw new Error(`[supabase] ${table} 조회 실패: ${error.message}`);
    out.push(...((data ?? []) as T[]));
    if (!data || data.length < size) break;
  }
  return out;
}

/**
 * 테이블 단위로 캐시 (항목당 용량 제한을 피하기 위해 나눔)
 * 관리자 저장 시에는 즉시 갱신되고, DB를 직접 고친 경우에도 최대 5분 안에 반영됩니다.
 */
const cachedTable = <T,>(table: string, order = "id") =>
  unstable_cache(() => selectAll<T>(table, order), ["tbl", table], { tags: [SHOP_CACHE_TAG], revalidate: 300 });

export const tables = {
  brands: cachedTable<CatalogData["brands"][number]>("brands", "display_order"),
  brandAliases: cachedTable<CatalogData["brandAliases"][number]>("brand_aliases"),
  categories: cachedTable<CatalogData["categories"][number]>("categories", "display_order"),
  products: cachedTable<Product & { measurements: CatalogData["measurements"][string] }>("products", "display_order"),
  productCategories: cachedTable<CatalogData["productCategories"][number]>("product_categories", "product_id"),
  images: cachedTable<CatalogData["images"][number]>("product_images", "display_order"),
  options: cachedTable<CatalogData["options"][number]>("product_options", "display_order"),
  variants: cachedTable<CatalogData["variants"][number]>("product_variants"),
  collections: cachedTable<CatalogData["collections"][number]>("collections", "display_order"),
  collectionProducts: cachedTable<CatalogData["collectionProducts"][number]>("collection_products", "display_order"),
  settings: cachedTable<{ key: string; value: unknown }>("site_settings", "key"),
  banners: cachedTable<import("@/types/models").Banner>("banners", "display_order"),
  sections: cachedTable<import("@/types/models").HomepageSection>("homepage_sections", "display_order"),
  notices: cachedTable<import("@/types/models").Notice>("notices", "created_at"),
  faqs: cachedTable<import("@/types/models").Faq>("faqs", "display_order"),
};

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const rows = await tables.settings();
  const row = rows.find((r) => r.key === key);
  return (row?.value as T) ?? fallback;
}

/** 카탈로그 전체 묶음. 캐시된 각 테이블을 합칩니다. */
export async function loadCatalogData(): Promise<CatalogData> {
  const [brands, brandAliases, categories, rawProducts, productCategories, images, options, variants, collections, collectionProducts, popularKeywords] =
    await Promise.all([
      tables.brands(), tables.brandAliases(), tables.categories(), tables.products(), tables.productCategories(),
      tables.images(), tables.options(), tables.variants(), tables.collections(), tables.collectionProducts(),
      getSetting<string[]>("popular_keywords", []),
    ]);
  const measurements: CatalogData["measurements"] = {};
  const products: Product[] = rawProducts.map(({ measurements: m, ...p }) => {
    measurements[p.id] = m ?? [];
    return p;
  });
  return { brands, brandAliases, categories, products, productCategories, images, options, variants, measurements, collections, collectionProducts, popularKeywords };
}
