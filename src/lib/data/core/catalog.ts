import "server-only";
import type { Brand, BrandAlias, Category, Collection, CollectionProduct, Product, ProductCategory, ProductImage, ProductMeasurement, ProductOption, ProductVariant } from "@/types/models";
import type {
  BrandWithCount,
  CategoryNode,
  FacetValue,
  ProductDetail,
  ProductFacets,
  ProductListResult,
  ProductQuery,
  ProductSummary,
  SearchSuggestion,
} from "@/types/view";
import type { CatalogRepository } from "../repositories";
import { GENDER_LABELS, GROUP_LABELS } from "@/lib/constants";
import { COLORS } from "@/data/mock/products";
import { editDistance, normalize, tokenize } from "@/lib/search/normalize";

/** 카탈로그 원본 데이터 (Mock 또는 DB에서 읽어 온 행 전체) */
export interface CatalogData {
  brands: Brand[];
  brandAliases: BrandAlias[];
  categories: Category[];
  products: Product[];
  productCategories: ProductCategory[];
  images: ProductImage[];
  options: ProductOption[];
  variants: ProductVariant[];
  measurements: Record<string, ProductMeasurement[]>;
  collections: Collection[];
  collectionProducts: CollectionProduct[];
  popularKeywords: string[];
}

const delay = <T,>(v: T) => Promise.resolve(v);

/**
 * 데이터 묶음으로 조회 저장소를 만듭니다.
 * 상품 수천 개 규모까지는 메모리 인덱스로 필터·검색·정렬하는 편이 빠르고 단순합니다.
 */
export function createCatalog(data: CatalogData): CatalogRepository {
  const { brands, brandAliases, categories, productCategories, images, options, variants, collections, collectionProducts, popularKeywords } = data;
  const measurements = new Map(Object.entries(data.measurements));
  // 숨김 처리된 브랜드의 상품은 화면에서 제외
  const brandIds = new Set(brands.filter((b) => b.is_active).map((b) => b.id));
  const products = data.products.filter((p) => brandIds.has(p.brand_id));

/* ───────── 인덱스 (서버 시작 시 1회) ───────── */
  const brandById = new Map(brands.map((b) => [b.id, b]));
  const brandBySlug = new Map(brands.map((b) => [b.slug, b]));
  const catById = new Map(categories.map((c) => [c.id, c]));
  const catByPath = new Map(categories.map((c) => [c.path, c]));
  const productBySlug = new Map(products.map((p) => [p.slug, p]));
  const productById = new Map(products.map((p) => [p.id, p]));

  const groupBy = <T, K>(arr: T[], key: (t: T) => K) => {
    const m = new Map<K, T[]>();
    for (const t of arr) {
      const k = key(t);
      const list = m.get(k);
      if (list) list.push(t);
      else m.set(k, [t]);
    }
    return m;
  };
  const variantsByProduct = groupBy(variants, (v) => v.product_id);
  const imagesByProduct = groupBy(images, (i) => i.product_id);
  const optionsByProduct = groupBy(options, (o) => o.product_id);
  const catsByProduct = groupBy(productCategories, (pc) => pc.product_id);
  const aliasesByBrand = groupBy(brandAliases, (a) => a.brand_id);

  function ancestors(cat: Category): Category[] {
    const out: Category[] = [];
    let cur: Category | undefined = cat;
    while (cur) {
      out.unshift(cur);
      cur = cur.parent_id ? catById.get(cur.parent_id) : undefined;
    }
    return out;
  }

  /** 상품이 속한 모든 카테고리 경로 (조상 포함) */
  const productPaths = new Map<string, Set<string>>();
  for (const p of products) {
    const set = new Set<string>();
    for (const pc of catsByProduct.get(p.id) ?? []) {
      const c = catById.get(pc.category_id);
      if (c) ancestors(c).forEach((a) => set.add(a.path));
    }
    productPaths.set(p.id, set);
  }

  /** 상품별 색상/사이즈/재고 요약 */
  const productFacts = new Map<string, { colors: Set<string>; sizes: Set<string>; inStock: boolean }>();
  for (const p of products) {
    const vs = variantsByProduct.get(p.id) ?? [];
    productFacts.set(p.id, {
      colors: new Set(vs.map((v) => v.options.color).filter(Boolean)),
      sizes: new Set(vs.map((v) => v.options.size).filter(Boolean)),
      inStock: p.status === "on_sale" && vs.some((v) => v.stock > 0),
    });
  }

  /** 검색 인덱스 */
  interface SearchDoc {
    brand: string[];
    name: string;
    code: string;
    other: string; // 카테고리, 태그, 소재 등
  }
  const searchIndex = new Map<string, SearchDoc>();
  for (const p of products) {
    const b = brandById.get(p.brand_id)!;
    const catNames = [...(catsByProduct.get(p.id) ?? [])].flatMap((pc) => {
      const c = catById.get(pc.category_id);
      return c ? ancestors(c).flatMap((a) => [a.name, a.name_en]) : [];
    });
    searchIndex.set(p.id, {
      brand: [b.name, b.name_ko, ...(aliasesByBrand.get(b.id) ?? []).map((a) => a.alias)].map(normalize),
      name: normalize(`${p.name} ${p.name_en}`) + normalize(p.name_en),
      code: normalize(p.code),
      other: normalize([...catNames, ...p.tags, ...p.materials, GENDER_LABELS[p.gender].ko, GROUP_LABELS[p.group].ko].join(" ")),
    });
  }

  function searchScore(p: Product, tokens: string[]): number {
    const doc = searchIndex.get(p.id)!;
    let score = 0;
    for (const t of tokens) {
      let s = 0;
      if (doc.code === t) s = 200;
      else if (doc.code.includes(t) && t.length >= 4) s = 80;
      if (doc.brand.some((b) => b === t)) s = Math.max(s, 60);
      else if (doc.brand.some((b) => b.includes(t))) s = Math.max(s, 40);
      if (doc.name.includes(t)) s = Math.max(s, 30);
      if (doc.other.includes(t)) s = Math.max(s, 15);
      if (s === 0) return 0; // 모든 토큰이 어딘가에 매칭되어야 함
      score += s;
    }
    return score;
  }

  /* ───────── 변환 ───────── */
  const discountRate = (p: Product) => (p.list_price > p.sale_price ? Math.round((1 - p.sale_price / p.list_price) * 100) : 0);

  function toSummary(p: Product): ProductSummary {
    const b = brandById.get(p.brand_id)!;
    const facts = productFacts.get(p.id)!;
    const colorOpt = optionsByProduct.get(p.id)?.find((o) => o.name === "color");
    const rate = discountRate(p);
    const soldOut = !facts.inStock;
    const badges: ProductSummary["badges"] = [];
    if (p.is_sample) badges.push("SAMPLE");
    if (soldOut) badges.push("SOLD OUT");
    if (p.is_new) badges.push("NEW");
    if (p.is_best) badges.push("BEST");
    if (rate > 0) badges.push("SALE");
    return {
      id: p.id,
      slug: p.slug,
      code: p.code,
      name: p.name,
      name_en: p.name_en,
      brand: { id: b.id, slug: b.slug, name: b.name, name_ko: b.name_ko },
      gender: p.gender,
      group: p.group,
      list_price: p.list_price,
      sale_price: p.sale_price,
      discount_rate: rate,
      thumbnail_url: p.thumbnail_url,
      hover_image_url: p.hover_image_url,
      colors: (colorOpt?.values ?? []).map((v) => ({ value: v.value, label: v.label, swatch: v.swatch ?? "#ccc" })),
      badges,
      is_sold_out: soldOut,
      review_count: p.review_count,
      rating_avg: p.rating_avg,
    };
  }

  /* ───────── 필터 ───────── */
  function matchesGender(p: Product, genders?: string[]) {
    if (!genders?.length) return true;
    // 남성/여성 선택 시 남녀공용 상품도 함께 노출
    return genders.includes(p.gender) || (p.gender === "unisex" && genders.some((g) => g === "men" || g === "women"));
  }

  const inCollection = function inCollection(p: Product, slug: string): boolean {
    const col = collections.find((c) => c.slug === slug);
    if (!col) return false;
    switch (col.rule) {
      case "new": return p.is_new;
      case "best": return p.is_best;
      case "recommended": return p.is_recommended;
      case "sale": return p.sale_price < p.list_price;
      case "unisex": return p.gender === "unisex";
      case "manual": return collectionProducts.some((cp) => cp.collection_id === col.id && cp.product_id === p.id);
    }
  }

  type Scored = { p: Product; score: number };

  function scope(query: ProductQuery): Scored[] {
    let list: Scored[] = products.filter((p) => p.status !== "hidden").map((p) => ({ p, score: 0 }));
    if (query.category) list = list.filter(({ p }) => productPaths.get(p.id)?.has(query.category!));
    if (query.leaf?.length) {
      const leaves = query.leaf;
      list = list.filter(({ p }) => [...(productPaths.get(p.id) ?? [])].some((path) => leaves.some((l) => path.endsWith(`/${l}`))));
    }
    if (query.collection) list = list.filter(({ p }) => inCollection(p, query.collection!));
    if (query.q?.trim()) {
      const tokens = tokenize(query.q);
      list = tokens.length ? list.map(({ p }) => ({ p, score: searchScore(p, tokens) })).filter((s) => s.score > 0) : [];
    }
    return list;
  }

  function applyFilters(list: Scored[], q: ProductQuery): Scored[] {
    return list.filter(({ p }) => {
      const f = productFacts.get(p.id)!;
      if (!matchesGender(p, q.gender)) return false;
      if (q.brand?.length && !q.brand.includes(brandById.get(p.brand_id)!.slug)) return false;
      if (q.group?.length && !q.group.includes(p.group)) return false;
      if (q.priceMin != null && p.sale_price < q.priceMin) return false;
      if (q.priceMax != null && p.sale_price > q.priceMax) return false;
      if (q.color?.length && !q.color.some((c) => f.colors.has(c))) return false;
      if (q.size?.length && !q.size.some((s) => f.sizes.has(s))) return false;
      if (q.material?.length && !q.material.some((m) => p.materials.includes(m))) return false;
      if (q.inStock && !f.inStock) return false;
      if (q.onSale && !(p.sale_price < p.list_price)) return false;
      return true;
    });
  }

  function sortList(list: Scored[], sort: ProductQuery["sort"], hasQuery: boolean): Scored[] {
    const arr = [...list];
    const byDate = (a: Product, b: Product) => b.created_at.localeCompare(a.created_at);
    switch (sort) {
      case "newest": return arr.sort((a, b) => byDate(a.p, b.p));
      case "popular": return arr.sort((a, b) => b.p.sales_count - a.p.sales_count);
      case "price_asc": return arr.sort((a, b) => a.p.sale_price - b.p.sale_price);
      case "price_desc": return arr.sort((a, b) => b.p.sale_price - a.p.sale_price);
      case "reviews": return arr.sort((a, b) => b.p.review_count - a.p.review_count);
      default:
        // 추천순: 검색 점수 → 추천/베스트 가중치 → 판매량, 품절은 뒤로
        return arr.sort((a, b) => {
          const soldA = productFacts.get(a.p.id)!.inStock ? 0 : 1;
          const soldB = productFacts.get(b.p.id)!.inStock ? 0 : 1;
          if (soldA !== soldB) return soldA - soldB;
          if (hasQuery && a.score !== b.score) return b.score - a.score;
          const w = (p: Product) => (p.is_recommended ? 2000 : 0) + (p.is_best ? 1000 : 0) + (p.is_new ? 500 : 0) + p.sales_count / 3;
          return w(b.p) - w(a.p);
        });
    }
  }

  function count<T extends string>(values: T[]): Map<T, number> {
    const m = new Map<T, number>();
    for (const v of values) m.set(v, (m.get(v) ?? 0) + 1);
    return m;
  }

  function buildFacets(list: Scored[], q: ProductQuery): ProductFacets {
    const ps = list.map((s) => s.p);
    const genderCount = count(ps.map((p) => p.gender));
    const gender: FacetValue[] = (["men", "women", "unisex"] as const)
      .map((g) => ({
        value: g,
        label: GENDER_LABELS[g].ko,
        count: g === "unisex" ? genderCount.get("unisex") ?? 0 : (genderCount.get(g) ?? 0) + (genderCount.get("unisex") ?? 0),
      }))
      .filter((f) => f.count > 0);

    const brandCount = count(ps.map((p) => p.brand_id));
    const brand = [...brandCount.entries()]
      .map(([id, c]) => {
        const b = brandById.get(id)!;
        return { value: b.slug, label: b.name, count: c };
      })
      .sort((a, b) => a.label.localeCompare(b.label));

    const groupCount = count(ps.map((p) => p.group));
    const group = (Object.keys(GROUP_LABELS) as (keyof typeof GROUP_LABELS)[])
      .map((g) => ({ value: g, label: GROUP_LABELS[g].ko, count: groupCount.get(g) ?? 0 }))
      .filter((f) => f.count > 0);

    const parent = q.category ? catByPath.get(q.category) : undefined;
    const children = categories
      .filter((c) => c.is_active && (parent ? c.parent_id === parent.id : c.depth === 0))
      .sort((a, b) => a.display_order - b.display_order);
    const category = children
      .map((c) => ({ value: c.path, label: c.name, count: ps.filter((p) => productPaths.get(p.id)?.has(c.path)).length }))
      .filter((f) => f.count > 0);

    const colorCount = count(ps.flatMap((p) => [...productFacts.get(p.id)!.colors]));
    const color = Object.entries(COLORS)
      .filter(([k]) => colorCount.has(k))
      .map(([k, v]) => ({ value: k, label: v.label, swatch: v.swatch, count: colorCount.get(k)! }));

    const sizeCount = count(ps.flatMap((p) => [...productFacts.get(p.id)!.sizes]));
    const sizeOrder = ["XS", "S", "M", "L", "XL", "FREE"];
    const size = [...sizeCount.entries()]
      .map(([s, c]) => ({ value: s, label: s, count: c }))
      .sort((a, b) => {
        const ia = sizeOrder.indexOf(a.value), ib = sizeOrder.indexOf(b.value);
        if (ia >= 0 || ib >= 0) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
        return Number(a.value) - Number(b.value);
      });

    const materialCount = count(ps.flatMap((p) => p.materials));
    const material = [...materialCount.entries()].map(([m, c]) => ({ value: m, label: m, count: c })).sort((a, b) => b.count - a.count);

    const prices = ps.map((p) => p.sale_price);
    return {
      gender, brand, group, category, color, size, material,
      price: { min: prices.length ? Math.min(...prices) : 0, max: prices.length ? Math.max(...prices) : 0 },
    };
  }


  /* ───────── 구현 ───────── */
  return {
    async getCategoryTree() {
      const nodes = new Map<string, CategoryNode>(categories.filter((c) => c.is_active).map((c) => [c.id, { ...c, children: [] }]));
      const roots: CategoryNode[] = [];
      for (const n of nodes.values()) {
        if (n.parent_id) nodes.get(n.parent_id)?.children.push(n);
        else roots.push(n);
      }
      const sortRec = (list: CategoryNode[]) => {
        list.sort((a, b) => a.display_order - b.display_order);
        list.forEach((n) => sortRec(n.children));
      };
      sortRec(roots);
      return roots;
    },

    async getCategoryByPath(path) {
      return delay(catByPath.get(path) ?? null);
    },

    async getCategoryBreadcrumbs(categoryId) {
      const c = catById.get(categoryId);
      return delay(c ? ancestors(c) : []);
    },

    async getBrands() {
      const counts = count(products.filter((p) => p.status !== "hidden").map((p) => p.brand_id));
      return brands
        .filter((b) => b.is_active)
        .sort((a, b) => a.display_order - b.display_order)
        .map<BrandWithCount>((b) => ({
          id: b.id, slug: b.slug, name: b.name, name_ko: b.name_ko, is_popular: b.is_popular,
          product_count: counts.get(b.id) ?? 0, description: b.description, cover_image_url: b.cover_image_url,
        }));
    },

    async getBrandBySlug(slug) {
      return delay(brandBySlug.get(slug) ?? null);
    },

    async listProducts(query) {
      const page = Math.max(1, query.page ?? 1);
      const pageSize = Math.min(100, Math.max(1, query.pageSize ?? 40));
      const scoped = scope(query);
      const facets = buildFacets(scoped, query);
      const filtered = sortList(applyFilters(scoped, query), query.sort, Boolean(query.q?.trim()));
      const total = filtered.length;
      const items = filtered.slice((page - 1) * pageSize, page * pageSize).map((s) => toSummary(s.p));
      const result: ProductListResult = { items, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)), facets };
      return result;
    },

    async getProductBySlug(slug) {
      const p = productBySlug.get(slug);
      if (!p || p.status === "hidden") return null;
      const b = brandById.get(p.brand_id) as Brand;
      const cats = (catsByProduct.get(p.id) ?? []).map((pc) => catById.get(pc.category_id)!).filter(Boolean);
      const primary = catById.get(p.primary_category_id) ?? cats[0];
      const imgs = (imagesByProduct.get(p.id) ?? []).sort((a, b) => a.display_order - b.display_order);
      const detail: ProductDetail = {
        ...p,
        brand: b,
        categories: cats,
        breadcrumbs: primary ? ancestors(primary) : [],
        images: imgs.filter((i) => i.kind === "gallery"),
        detail_images: imgs.filter((i) => i.kind === "detail"),
        options: (optionsByProduct.get(p.id) ?? []).sort((a, b) => a.display_order - b.display_order),
        variants: variantsByProduct.get(p.id) ?? [],
        measurements: measurements.get(p.id) ?? [],
        discount_rate: discountRate(p),
        is_sold_out: !productFacts.get(p.id)!.inStock,
      };
      return detail;
    },

    async getProductSummariesByIds(ids) {
      return ids.map((id) => productById.get(id)).filter((p): p is Product => Boolean(p && p.status !== "hidden")).map(toSummary);
    },

    async getRelatedProducts(productId, kind, limit) {
      const p = productById.get(productId);
      if (!p) return [];
      const pool = products.filter((x) => x.id !== p.id && x.status !== "hidden");
      let list: Product[];
      if (kind === "brand") list = pool.filter((x) => x.brand_id === p.brand_id);
      else if (kind === "category") list = pool.filter((x) => x.primary_category_id === p.primary_category_id || productPaths.get(x.id)?.has(catById.get(p.primary_category_id)?.path ?? ""));
      else list = pool.filter((x) => x.group !== p.group && (x.gender === p.gender || x.gender === "unisex" || p.gender === "unisex"));
      return list.sort((a, b) => b.sales_count - a.sales_count).slice(0, limit).map(toSummary);
    },

    async getCollection(slug) {
      return delay(collections.find((c) => c.slug === slug && c.is_active) ?? null);
    },

    async listCollections(kind) {
      return collections.filter((c) => c.is_active && (!kind || c.kind === kind)).sort((a, b) => a.display_order - b.display_order);
    },

    async listProductSlugs(page, pageSize) {
      const list = products.filter((p) => p.status !== "hidden" && !p.is_sample);
      return {
        items: list.slice((page - 1) * pageSize, page * pageSize).map((p) => ({ slug: p.slug, updated_at: p.updated_at })),
        total: list.length, page, pageSize, totalPages: Math.ceil(list.length / pageSize),
      };
    },

    async suggest(q) {
      const tokens = tokenize(q);
      const empty: SearchSuggestion = { products: [], brands: [], categories: [], keywords: [] };
      if (!tokens.length) return empty;
      const nq = tokens.join("");

      const brandHits = brands
        .filter((b) => [b.name, b.name_ko, ...(aliasesByBrand.get(b.id) ?? []).map((a) => a.alias)].some((n) => normalize(n).includes(nq)))
        .slice(0, 4)
        .map((b) => ({ slug: b.slug, name: b.name, name_ko: b.name_ko }));

      const catHits = categories
        .filter((c) => c.depth > 0 && (normalize(c.name).includes(nq) || normalize(c.name_en).includes(nq)))
        .slice(0, 5)
        .map((c) => ({ path: c.path, label: ancestors(c).map((a) => a.name).join(" › ") }));

      const productHits = products
        .filter((p) => p.status !== "hidden")
        .map((p) => ({ p, s: searchScore(p, tokens) }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s || b.p.sales_count - a.p.sales_count)
        .slice(0, 5)
        .map(({ p }) => ({ slug: p.slug, name: p.name, brand: brandById.get(p.brand_id)!.name, thumbnail_url: p.thumbnail_url, sale_price: p.sale_price }));

      const keywords = popularKeywords.filter((k) => normalize(k).includes(nq)).slice(0, 4);
      return { products: productHits, brands: brandHits, categories: catHits, keywords };
    },

    async similarKeywords(q) {
      const nq = normalize(q);
      if (!nq) return [];
      const dict = new Set<string>([
        ...brands.flatMap((b) => [b.name, b.name_ko]),
        ...brandAliases.map((a) => a.alias),
        ...categories.filter((c) => c.depth === 2).map((c) => c.name),
        ...popularKeywords,
      ]);
      return [...dict]
        .map((w) => ({ w, d: editDistance(nq, normalize(w)) }))
        .filter(({ w, d }) => d > 0 && d <= Math.max(1, Math.floor(normalize(w).length / 3)))
        .sort((a, b) => a.d - b.d)
        .slice(0, 5)
        .map(({ w }) => w);
    },
  };
}
