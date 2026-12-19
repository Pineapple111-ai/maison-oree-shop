/**
 * 개발용 Mock 상품 생성기.
 * 시드 고정 난수로 항상 같은 상품 목록을 만듭니다 (서버/클라이언트 결과 동일).
 * 실제 DB 연동 시 이 파일은 사용되지 않습니다.
 */
import type {
  Gender,
  Product,
  ProductCategory,
  ProductImage,
  ProductMeasurement,
  ProductOption,
  ProductOptionValue,
  ProductVariant,
} from "@/types/models";
import { brands } from "./brands";
import { categories, leafMeta, type SizeType } from "./categories";

export const COLORS: Record<string, { label: string; swatch: string }> = {
  black: { label: "블랙", swatch: "#151515" },
  ivory: { label: "아이보리", swatch: "#EFE9DC" },
  beige: { label: "베이지", swatch: "#D8C7A8" },
  camel: { label: "카멜", swatch: "#B08350" },
  brown: { label: "브라운", swatch: "#5E4030" },
  navy: { label: "네이비", swatch: "#1F2A44" },
  grey: { label: "그레이", swatch: "#9C9A96" },
  charcoal: { label: "차콜", swatch: "#3B3B3D" },
  khaki: { label: "카키", swatch: "#6B6A4B" },
  burgundy: { label: "버건디", swatch: "#5C1F2A" },
  white: { label: "화이트", swatch: "#FAFAF8" },
  silver: { label: "실버", swatch: "#C4C6C8" },
  gold: { label: "골드", swatch: "#C8A862" },
};

const SIZES: Record<SizeType, string[]> = {
  apparel: ["XS", "S", "M", "L", "XL"],
  bottom: ["26", "28", "30", "32", "34"],
  shoes: ["230", "240", "250", "260", "270", "280"],
  one: ["FREE"],
  ring: ["9", "11", "13", "15"],
  belt: ["80", "85", "90", "95"],
};

const PREFIXES: [string, string][] = [
  ["시그니처", "Signature"], ["아카이브", "Archive"], ["에센셜", "Essential"], ["클래식", "Classic"],
  ["모던", "Modern"], ["릴랙스드", "Relaxed"], ["테일러드", "Tailored"], ["미니멀", "Minimal"],
  ["헤리티지", "Heritage"], ["컨투어", "Contour"], ["소프트", "Soft"], ["에디션", "Edition"],
];

/* 시드 고정 난수 */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261219);
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)];
const between = (min: number, max: number) => Math.floor(min + rand() * (max - min + 1));
const chance = (p: number) => rand() < p;
const sample = <T,>(arr: readonly T[], n: number): T[] => {
  const copy = [...arr];
  const out: T[] = [];
  while (out.length < n && copy.length) out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
  return out;
};

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const JEWELRY_SHAPES = new Set(["necklace", "earring", "bracelet", "ring"]);
const METAL_SHAPES = new Set(["watch", "keyring", "glasses", "sunglasses"]);

function colorPool(shape: string): string[] {
  if (JEWELRY_SHAPES.has(shape)) return ["silver", "gold"];
  if (METAL_SHAPES.has(shape)) return ["black", "silver", "gold", "brown"];
  if (shape === "jeans") return ["navy", "black", "grey", "ivory"];
  return ["black", "ivory", "beige", "camel", "brown", "navy", "grey", "charcoal", "khaki", "burgundy", "white"];
}

function measurementsFor(sizeType: SizeType, sizes: string[]): ProductMeasurement[] {
  if (sizeType === "apparel")
    return sizes.map((s, i) => ({ size: s, values: { 총장: 66 + i * 2, 어깨너비: 42 + i * 2, 가슴단면: 50 + i * 2.5, 소매길이: 60 + i } }));
  if (sizeType === "bottom")
    return sizes.map((s, i) => ({ size: s, values: { 총장: 100 + i, 허리단면: 34 + i * 2, 엉덩이단면: 48 + i * 2, 밑단단면: 19 + i * 0.5 } }));
  if (sizeType === "shoes") return sizes.map((s) => ({ size: s, values: { 발길이: Number(s) / 10, 굽높이: 3 } }));
  return [];
}

export interface MockProductBundle {
  products: Product[];
  productCategories: ProductCategory[];
  images: ProductImage[];
  options: ProductOption[];
  variants: ProductVariant[];
  measurements: Map<string, ProductMeasurement[]>;
  /** 이미지 생성 스크립트용: 상품별 [shape, color] */
  imageKeys: Map<string, { shape: string; colors: string[] }>;
}

function generate(): MockProductBundle {
  const leaves = categories.filter((c) => c.depth === 2);
  const products: Product[] = [];
  const productCategories: ProductCategory[] = [];
  const images: ProductImage[] = [];
  const options: ProductOption[] = [];
  const variants: ProductVariant[] = [];
  const measurements = new Map<string, ProductMeasurement[]>();
  const imageKeys = new Map<string, { shape: string; colors: string[] }>();
  const usedSlugs = new Set<string>();

  const TOTAL = 264;
  const baseDate = Date.UTC(2026, 11, 18);

  for (let i = 0; i < TOTAL; i++) {
    // 모든 리프에 최소 1개 이상 배치되도록 순환 후 무작위
    const cat = i < leaves.length ? leaves[i] : pick(leaves);
    const meta = leafMeta.get(cat.id)!;
    const brand = pick(brands);
    const [prefixKo, prefixEn] = pick(PREFIXES);
    const [nounKo, nounEn] = pick(meta.nouns);
    const materials = sample(meta.materials, Math.min(meta.materials.length, chance(0.3) ? 2 : 1));

    // 남녀공용: 의류(티/맨투맨/후드/트레이닝)·가방 일부·액세서리 일부
    let gender: Gender = cat.gender as Gender;
    if (["t-shirts", "sweatshirts", "hoodies", "training", "backpacks", "travel", "card-wallets", "hats", "sneakers"].includes(cat.slug) && chance(0.35)) {
      gender = "unisex";
    }

    const id = `prd_${String(i + 1).padStart(4, "0")}`;
    const name = `${prefixKo} ${materials[0] === "코튼" || materials[0] === "레더" ? "" : materials[0] + " "}${nounKo}`.replace(/\s+/g, " ").trim();
    const name_en = `${prefixEn} ${nounEn}`;
    let slug = slugify(`${brand.name}-${name_en}`);
    if (usedSlugs.has(slug)) slug = `${slug}-${i + 1}`;
    usedSlugs.add(slug);

    const list = between(meta.priceRange[0], meta.priceRange[1]) * 10000 + pick([0, 0, 5000, 9000]);
    const onSale = chance(0.28);
    const rate = onSale ? pick([10, 15, 20, 25, 30, 40, 50]) : 0;
    const sale = Math.round((list * (1 - rate / 100)) / 1000) * 1000;

    const colors = sample(colorPool(meta.shape), between(1, Math.min(4, colorPool(meta.shape).length)));
    const sizes = SIZES[meta.sizeType];
    const soldOut = chance(0.07);

    const daysAgo = between(0, 240);
    const created = new Date(baseDate - daysAgo * 86400000).toISOString();

    const reviewCount = chance(0.2) ? 0 : between(1, 420);
    const sales = between(0, 3000);

    products.push({
      id,
      code: `MO-${String(26 - (daysAgo > 180 ? 1 : 0))}${pick(["S", "F"])}-${String(100000 + i * 37).slice(-6)}`,
      brand_id: brand.id,
      name,
      name_en,
      slug,
      gender,
      group: cat.group!,
      primary_category_id: cat.id,
      list_price: list,
      sale_price: sale,
      thumbnail_url: `/images/p/${meta.shape}-${colors[0]}-a.webp`,
      hover_image_url: `/images/p/${meta.shape}-${colors[0]}-b.webp`,
      description:
        `${brand.name_ko}의 ${nounKo}입니다. ${materials.join("·")} 소재를 사용해 가볍고 견고하며, ` +
        `군더더기 없는 디자인으로 다양한 스타일에 자연스럽게 어울립니다. 장기간 착용에도 형태가 쉽게 변하지 않도록 마감했습니다.`,
      materials,
      care: materials.some((m) => ["캐시미어", "울", "실크"].includes(m)) ? "드라이클리닝 권장" : "부드러운 천으로 오염을 닦아 보관",
      tags: [cat.name, nounKo, ...materials],
      status: soldOut ? "sold_out" : "on_sale",
      is_new: daysAgo <= 30,
      is_best: sales > 2200,
      is_recommended: chance(0.15),
      review_count: reviewCount,
      rating_avg: reviewCount ? Math.round((3.8 + rand() * 1.2) * 10) / 10 : 0,
      sales_count: sales,
      view_count: sales * between(3, 9),
      display_order: i,
      created_at: created,
      updated_at: created,
    });

    // 카테고리 다대다: 대표 리프 + 남녀공용이면 반대 성별 동일 리프
    productCategories.push({ product_id: id, category_id: cat.id });
    if (gender === "unisex") {
      const other = cat.gender === "men" ? "women" : "men";
      const twin = categories.find((c) => c.path === cat.path.replace(/^(men|women)/, other));
      if (twin) productCategories.push({ product_id: id, category_id: twin.id });
    }

    // 이미지: 색상별 a(정면)/b(보조컷)/c(디테일)
    colors.forEach((c, ci) => {
      (["a", "b", "c"] as const).forEach((v, vi) => {
        images.push({
          id: `${id}_img_${c}_${v}`,
          product_id: id,
          url: `/images/p/${meta.shape}-${c}-${v}.webp`,
          alt: `${brand.name} ${name} ${COLORS[c].label} ${["정면", "측면", "디테일"][vi]}`,
          kind: "gallery",
          color_value: c,
          display_order: ci * 10 + vi,
        });
      });
    });
    images.push({
      id: `${id}_img_detail`,
      product_id: id,
      url: `/images/p/${meta.shape}-${colors[0]}-c.webp`,
      alt: `${name} 상세 이미지`,
      kind: "detail",
      color_value: null,
      display_order: 100,
    });
    imageKeys.set(id, { shape: meta.shape, colors });

    // 옵션
    const colorValues: ProductOptionValue[] = colors.map((c) => ({ value: c, label: COLORS[c].label, swatch: COLORS[c].swatch }));
    options.push({ id: `${id}_opt_color`, product_id: id, name: "color", label: "색상", values: colorValues, display_order: 0 });
    options.push({ id: `${id}_opt_size`, product_id: id, name: "size", label: "사이즈", values: sizes.map((s) => ({ value: s, label: s })), display_order: 1 });

    // 변형(SKU)
    colors.forEach((c) => {
      sizes.forEach((s) => {
        const stock = soldOut ? 0 : chance(0.12) ? 0 : between(1, 25);
        variants.push({
          id: `${id}_${c}_${s}`,
          product_id: id,
          sku: `${id.toUpperCase()}-${c.slice(0, 3).toUpperCase()}-${s}`,
          options: { color: c, size: s },
          price_delta: 0,
          stock,
          is_active: true,
        });
      });
    });
    measurements.set(id, measurementsFor(meta.sizeType, sizes));
  }

  return { products, productCategories, images, options, variants, measurements, imageKeys };
}

export const mockProducts = generate();
