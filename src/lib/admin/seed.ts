import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { mockCatalogData } from "@/lib/data/mock/catalog";
import { siteSettings } from "@/data/mock/settings";
import { COLORS } from "@/data/mock/products";
import {
  banners, categoryShortcuts, faqs, homepageSections, inquiriesFor, mockMyInquiries, mockOrderItems, mockOrders, notices, popularKeywords, reviewsFor,
} from "@/data/mock/content";

async function insertChunks(db: SupabaseClient, table: string, rows: object[], size = 500) {
  for (let i = 0; i < rows.length; i += size) {
    const { error } = await db.from(table).insert(rows.slice(i, i + size));
    if (error) throw new Error(`${table}: ${error.message}`);
  }
}

/** 개발용 샘플 데이터(가상 상품 [샘플] 표시)를 빈 DB에 넣습니다. 이미 상품이 있으면 아무것도 하지 않습니다. */
export async function seedSampleData(db: SupabaseClient): Promise<{ ok: true; summary: string } | { ok: false; error: string }> {
  const { count } = await db.from("products").select("id", { count: "exact", head: true });
  if ((count ?? 0) > 0) return { ok: false, error: "이미 상품 데이터가 있어 샘플을 넣지 않았습니다." };

  const d = mockCatalogData;
  const products = d.products.map((p) => ({ ...p, measurements: d.measurements[p.id] ?? [] }));
  const productIds = new Set(d.products.map((p) => p.id));
  const brandName = new Map(d.brands.map((b) => [b.id, b.name]));

  try {
    // 카테고리는 부모 → 자식 순서로
    const cats = [...d.categories].sort((a, b) => a.depth - b.depth);
    await insertChunks(db, "brands", d.brands);
    await insertChunks(db, "brand_aliases", d.brandAliases);
    await insertChunks(db, "categories", cats);
    await insertChunks(db, "products", products, 200);
    await insertChunks(db, "product_categories", d.productCategories);
    await insertChunks(db, "product_images", d.images);
    await insertChunks(db, "product_options", d.options);
    await insertChunks(db, "product_variants", d.variants);
    await insertChunks(db, "collections", d.collections);
    await insertChunks(db, "collection_products", d.collectionProducts);
    await insertChunks(db, "banners", banners);
    await insertChunks(db, "homepage_sections", homepageSections);
    await insertChunks(db, "notices", notices);
    await insertChunks(db, "faqs", faqs);
    await insertChunks(db, "reviews", d.products.flatMap((p) => reviewsFor(p.id, p.review_count)));
    await insertChunks(db, "inquiries", [...d.products.flatMap((p) => inquiriesFor(p.id)), ...mockMyInquiries].filter((q) => !q.product_id || productIds.has(q.product_id)));
    await insertChunks(db, "orders", mockOrders);
    await insertChunks(db, "order_items", mockOrderItems.map((i) => {
      const p = d.products.find((x) => x.id === i.product_id)!;
      const [color, size] = i.option_label.split(" / ");
      return { ...i, brand_name: brandName.get(p.brand_id) ?? "", option_label: `${COLORS[color]?.label ?? color} / ${size}` };
    }));
    const { error } = await db.from("site_settings").upsert([
      { key: "site", value: siteSettings },
      { key: "popular_keywords", value: popularKeywords },
      { key: "category_shortcuts", value: categoryShortcuts },
    ]);
    if (error) throw new Error(`site_settings: ${error.message}`);
  } catch (e) {
    return { ok: false, error: `샘플 데이터 저장 중 오류: ${(e as Error).message}` };
  }
  return { ok: true, summary: `브랜드 ${d.brands.length}개, 상품 ${d.products.length}개를 넣었습니다.` };
}
