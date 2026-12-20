"use server";
import { adminDb } from "@/lib/admin/db";
import { refreshShop } from "@/lib/admin/revalidate";
import { saveProduct, type VariantInput } from "@/lib/admin/products";
import type { ProductCsvRow } from "@/lib/admin/csv";
import { COLORS } from "@/data/mock/products";
import type { Brand, Category, Gender, ProductImage, ProductOption, ProductVariant, SaleStatus } from "@/types/models";

const split = (v?: string) => (v ?? "").split(/[|\n]/).map((s) => s.trim()).filter(Boolean);
const yes = (v?: string) => /^(y|yes|o|1|true|예|네)$/i.test((v ?? "").trim());
const num = (v?: string) => Number((v ?? "").replace(/[^\d]/g, "")) || 0;
const STATUS: Record<string, SaleStatus> = { 판매중: "on_sale", 품절: "sold_out", 숨김: "hidden", 판매종료: "discontinued", on_sale: "on_sale", sold_out: "sold_out", hidden: "hidden", discontinued: "discontinued" };
const GENDER: Record<string, Gender> = { 남성: "men", 여성: "women", 남녀공용: "unisex", 공용: "unisex", men: "men", women: "women", unisex: "unisex" };
const colorByLabel = new Map(Object.entries(COLORS).flatMap(([k, c]) => [[k, { value: k, label: c.label, swatch: c.swatch }], [c.label, { value: k, label: c.label, swatch: c.swatch }]] as const));

export interface ImportResult { line: number; ok: boolean; message: string }

export async function importProductsAction(rows: { line: number; row: ProductCsvRow }[]): Promise<ImportResult[]> {
  const { db } = await adminDb();
  const [{ data: brandRows }, { data: catRows }] = await Promise.all([db.from("brands").select("*"), db.from("categories").select("*")]);
  const brands = (brandRows ?? []) as Brand[];
  const cats = (catRows ?? []) as Category[];
  const catById = new Map(cats.map((c) => [c.id, c]));
  const labelOf = (c: Category) => {
    const n: string[] = [];
    let cur: Category | undefined = c;
    while (cur) { n.unshift(cur.name); cur = cur.parent_id ? catById.get(cur.parent_id) : undefined; }
    return n.join(">");
  };
  const findBrand = (v: string) => {
    const k = v.trim().toLowerCase();
    return brands.find((b) => b.slug === k || b.name.toLowerCase() === k || b.name_ko === v.trim());
  };
  const findCat = (v: string) => {
    const k = v.trim().replace(/\s*[>›]\s*/g, ">");
    return cats.find((c) => c.path === k || labelOf(c) === k);
  };

  const results: ImportResult[] = [];
  for (const { line, row } of rows) {
    try {
      const code = (row.상품코드 ?? "").trim();
      const { data: existing } = code ? await db.from("products").select("*").eq("code", code).maybeSingle() : { data: null };

      const brand = row.브랜드 ? findBrand(row.브랜드) : existing ? brands.find((b) => b.id === existing.brand_id) : undefined;
      if (!brand) { results.push({ line, ok: false, message: `브랜드를 찾을 수 없음: ${row.브랜드 ?? "(비어 있음)"}` }); continue; }
      const cat = row.카테고리 ? findCat(row.카테고리) : existing ? catById.get(existing.primary_category_id) : undefined;
      if (!cat) { results.push({ line, ok: false, message: `카테고리를 찾을 수 없음: ${row.카테고리 ?? "(비어 있음)"} (예: women/bags/tote 또는 여성>가방>토트백)` }); continue; }

      // 기존 상품이면 빈 칸은 기존 값을 유지
      let images = split(row.이미지);
      let detail = split(row.상세이미지);
      let variants: VariantInput | null = null;
      let extraCats: string[] = [];
      if (existing) {
        const [{ data: imgs }, { data: opts }, { data: vars }, { data: pcs }] = await Promise.all([
          db.from("product_images").select("*").eq("product_id", existing.id).order("display_order"),
          db.from("product_options").select("*").eq("product_id", existing.id),
          db.from("product_variants").select("*").eq("product_id", existing.id),
          db.from("product_categories").select("category_id").eq("product_id", existing.id),
        ]);
        extraCats = (pcs ?? []).map((x) => x.category_id as string).filter((c) => c !== existing.primary_category_id && c !== cat.id);
        const im = (imgs ?? []) as ProductImage[];
        if (!images.length) images = im.filter((i) => i.kind === "gallery").map((i) => i.url);
        if (!row.상세이미지) detail = im.filter((i) => i.kind === "detail").map((i) => i.url);
        const o = (opts ?? []) as ProductOption[];
        variants = {
          colors: (o.find((x) => x.name === "color")?.values ?? []).map((v) => ({ value: v.value, label: v.label, swatch: v.swatch ?? "#cccccc" })),
          sizes: (o.find((x) => x.name === "size")?.values ?? []).map((v) => v.value),
          stock: Object.fromEntries(((vars ?? []) as ProductVariant[]).map((v) => [`${v.options.color}|${v.options.size}`, v.stock])),
        };
      }
      const colors = split(row.색상).map((c) => colorByLabel.get(c) ?? colorByLabel.get(c.toLowerCase()) ?? { value: c.toLowerCase().replace(/\s+/g, "-"), label: c, swatch: "#cccccc" });
      const sizes = split(row.사이즈).map((s) => s.toUpperCase());
      if (!variants || colors.length || sizes.length || row.재고) {
        const v: VariantInput = {
          colors: colors.length ? colors : variants?.colors.length ? variants.colors : [{ value: "black", label: "블랙", swatch: COLORS.black.swatch }],
          sizes: sizes.length ? sizes : variants?.sizes.length ? variants.sizes : ["FREE"],
          stock: {},
        };
        const stockAll = row.재고 ? num(row.재고) : null;
        for (const c of v.colors) for (const s of v.sizes) v.stock[`${c.value}|${s}`] = stockAll ?? variants?.stock[`${c.value}|${s}`] ?? 0;
        variants = v;
      }

      const pick = <T,>(csv: string | undefined, parse: (v: string) => T, old: T, fallback: T): T => (csv && csv.trim() ? parse(csv) : existing ? old : fallback);
      const r = await saveProduct(db, {
        id: existing?.id ?? null,
        brand_id: brand.id,
        code,
        name: pick(row.상품명, (v) => v.trim(), existing?.name, ""),
        name_en: pick(row.영문상품명, (v) => v.trim(), existing?.name_en, ""),
        gender: pick(row.성별, (v) => GENDER[v.trim()] ?? "unisex", existing?.gender, cat.gender ?? "unisex"),
        primary_category_id: cat.id,
        extra_category_ids: extraCats,
        list_price: pick(row.정상가, num, existing?.list_price, 0),
        sale_price: pick(row.판매가, num, existing?.sale_price, 0),
        status: pick(row.판매상태, (v) => STATUS[v.trim()] ?? "on_sale", existing?.status, "on_sale"),
        is_new: pick(row.신상품, yes, existing?.is_new, false),
        is_best: pick(row.베스트, yes, existing?.is_best, false),
        is_recommended: pick(row.추천, yes, existing?.is_recommended, false),
        is_sample: pick(row.샘플, yes, existing?.is_sample, false),
        description: pick(row.상품설명, (v) => v, existing?.description, ""),
        materials: pick(row.소재, split, existing?.materials, []),
        care: existing?.care ?? null,
        tags: pick(row.태그, split, existing?.tags, []),
        images,
        detail_images: detail,
        variants: variants!,
      }, cats, brand.slug);
      results.push(r.ok ? { line, ok: true, message: r.created ? "새로 등록" : "수정" } : { line, ok: false, message: r.error });
    } catch (e) {
      results.push({ line, ok: false, message: (e as Error).message });
    }
  }
  if (results.some((r) => r.ok)) refreshShop();
  return results;
}
