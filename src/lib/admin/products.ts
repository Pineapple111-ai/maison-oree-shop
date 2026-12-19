import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Category, Gender, ProductGroup, ProductVariant, SaleStatus } from "@/types/models";
import { slugify } from "./form";

export interface VariantInput {
  colors: { value: string; label: string; swatch: string }[];
  sizes: string[];
  stock: Record<string, number>;
}

export interface ProductInput {
  id?: string | null;
  brand_id: string;
  code?: string;
  name: string;
  name_en: string;
  gender: Gender;
  primary_category_id: string;
  extra_category_ids?: string[];
  list_price: number;
  sale_price: number;
  status: SaleStatus;
  is_new: boolean;
  is_best: boolean;
  is_recommended: boolean;
  is_sample: boolean;
  description: string;
  materials: string[];
  care: string | null;
  tags: string[];
  images: string[];
  detail_images: string[];
  variants: VariantInput;
}

export type SaveResult = { ok: true; id: string; created: boolean } | { ok: false; error: string };

/** 카테고리에서 상품군(의류/가방/신발/액세서리) 찾기 */
export function groupOf(catId: string, cats: Category[]): ProductGroup | null {
  const byId = new Map(cats.map((c) => [c.id, c]));
  let cur = byId.get(catId);
  while (cur) {
    if (cur.group) return cur.group;
    cur = cur.parent_id ? byId.get(cur.parent_id) : undefined;
  }
  return null;
}

function newCode(): string {
  const yy = new Date().getFullYear().toString().slice(2);
  return `MO-${yy}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

/** 상품 저장 (기본정보 + 카테고리 + 이미지 + 옵션/재고). 폼과 CSV 일괄등록이 함께 사용합니다. */
export async function saveProduct(db: SupabaseClient, input: ProductInput, cats: Category[], brandSlug: string): Promise<SaveResult> {
  const group = groupOf(input.primary_category_id, cats);
  if (!group) return { ok: false, error: "카테고리를 확인해 주세요 (상품군을 알 수 없음)." };
  if (!input.name.trim()) return { ok: false, error: "상품명을 입력해 주세요." };
  if (input.sale_price <= 0) return { ok: false, error: "판매가를 입력해 주세요." };
  const listPrice = Math.max(input.list_price, input.sale_price);
  const v = input.variants;
  if (!v.colors.length || !v.sizes.length) return { ok: false, error: "색상과 사이즈를 1개 이상 입력해 주세요." };

  const code = (input.code || "").trim() || newCode();
  const row = {
    code,
    brand_id: input.brand_id,
    name: input.name.trim(),
    name_en: input.name_en.trim(),
    gender: input.gender,
    group,
    primary_category_id: input.primary_category_id,
    list_price: listPrice,
    sale_price: input.sale_price,
    thumbnail_url: input.images[0] ?? "",
    hover_image_url: input.images[1] ?? null,
    description: input.description,
    materials: input.materials,
    care: input.care,
    tags: input.tags,
    status: input.status,
    is_new: input.is_new,
    is_best: input.is_best,
    is_recommended: input.is_recommended,
    is_sample: input.is_sample,
  };

  let id = input.id ?? null;
  let created = false;
  if (id) {
    const { error } = await db.from("products").update(row).eq("id", id);
    if (error) return { ok: false, error: error.code === "23505" ? "같은 상품코드가 이미 있습니다." : error.message };
  } else {
    const base = slugify(`${brandSlug}-${input.name_en || code}`) || slugify(code);
    const slug = `${base}-${code.toLowerCase().replace(/[^a-z0-9]/g, "").slice(-6)}`;
    const { data, error } = await db.from("products").insert({ ...row, slug }).select("id").single();
    if (error) return { ok: false, error: error.code === "23505" ? `같은 상품코드(${code})가 이미 있습니다.` : error.message };
    id = data.id as string;
    created = true;
  }

  // 카테고리
  const catIds = [...new Set([input.primary_category_id, ...(input.extra_category_ids ?? [])])];
  await db.from("product_categories").delete().eq("product_id", id);
  await db.from("product_categories").insert(catIds.map((category_id) => ({ product_id: id, category_id })));

  // 이미지
  await db.from("product_images").delete().eq("product_id", id);
  const imgs = [
    ...input.images.map((url, i) => ({ product_id: id, url, alt: `${row.name} ${i + 1}`, kind: "gallery", display_order: i })),
    ...input.detail_images.map((url, i) => ({ product_id: id, url, alt: `${row.name} 상세 ${i + 1}`, kind: "detail", display_order: i })),
  ];
  if (imgs.length) await db.from("product_images").insert(imgs);

  // 옵션
  await db.from("product_options").delete().eq("product_id", id);
  await db.from("product_options").insert([
    { product_id: id, name: "color", label: "색상", values: v.colors, display_order: 0 },
    { product_id: id, name: "size", label: "사이즈", values: v.sizes.map((s) => ({ value: s, label: s })), display_order: 1 },
  ]);

  // 재고(SKU): 같은 색상·사이즈 조합은 기존 id 유지 (장바구니 호환)
  const { data: existing } = await db.from("product_variants").select("*").eq("product_id", id);
  const byKey = new Map(((existing ?? []) as ProductVariant[]).map((x) => [`${x.options.color}|${x.options.size}`, x]));
  const keep = new Set<string>();
  const upserts = v.colors.flatMap((c) =>
    v.sizes.map((s) => {
      const k = `${c.value}|${s}`;
      const old = byKey.get(k);
      if (old) keep.add(old.id);
      return {
        ...(old ? { id: old.id } : {}),
        product_id: id,
        sku: `${code}-${c.value}-${s}`.toUpperCase(),
        options: { color: c.value, size: s },
        price_delta: old?.price_delta ?? 0,
        stock: Math.max(0, Math.floor(v.stock[k] ?? 0)),
        is_active: true,
      };
    }),
  );
  const removed = ((existing ?? []) as ProductVariant[]).filter((x) => !keep.has(x.id)).map((x) => x.id);
  if (removed.length) await db.from("product_variants").delete().in("id", removed);
  const withId = upserts.filter((u) => "id" in u);
  const withoutId = upserts.filter((u) => !("id" in u));
  if (withId.length) {
    const { error } = await db.from("product_variants").upsert(withId);
    if (error) return { ok: false, error: `재고 저장 실패: ${error.message}` };
  }
  if (withoutId.length) {
    const { error } = await db.from("product_variants").insert(withoutId);
    if (error) return { ok: false, error: `재고 저장 실패: ${error.message}` };
  }

  return { ok: true, id, created };
}
