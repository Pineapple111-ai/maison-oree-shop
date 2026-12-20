/**
 * 화면에서 쓰는 조회 결과(DTO) 타입.
 * 데이터 계층이 DB 모델을 조합해서 이 형태로 돌려줍니다.
 */
import type {
  Brand,
  Category,
  Gender,
  Product,
  ProductGroup,
  ProductImage,
  ProductMeasurement,
  ProductOption,
  ProductVariant,
  SortKey,
} from "./models";

/** 상품 카드에 필요한 최소 정보 */
export interface ProductSummary {
  id: string;
  slug: string;
  code: string;
  name: string;
  name_en: string;
  brand: { id: string; slug: string; name: string; name_ko: string };
  gender: Gender;
  group: ProductGroup;
  list_price: number;
  sale_price: number;
  discount_rate: number; // 0~100 정수
  thumbnail_url: string;
  hover_image_url: string | null;
  colors: { value: string; label: string; swatch: string }[];
  badges: ProductBadge[];
  is_sold_out: boolean;
  review_count: number;
  rating_avg: number;
}

export type ProductBadge = "SAMPLE" | "NEW" | "BEST" | "SALE" | "SOLD OUT";

export interface ProductDetail extends Product {
  brand: Brand;
  categories: Category[];
  breadcrumbs: Category[];
  images: ProductImage[];
  detail_images: ProductImage[];
  options: ProductOption[];
  variants: ProductVariant[];
  measurements: ProductMeasurement[];
  discount_rate: number;
  is_sold_out: boolean;
}

/** 목록 조회 조건 — URL 쿼리와 1:1 */
export interface ProductQuery {
  q?: string;
  gender?: Gender[];
  brand?: string[]; // brand slug
  category?: string; // category path (예: women/bags/tote) — 하위 포함
  /** 성별 무관 최하위 카테고리 slug (예: wallets, watches) */
  leaf?: string[];
  group?: ProductGroup[];
  collection?: string; // collection slug
  priceMin?: number;
  priceMax?: number;
  color?: string[];
  size?: string[];
  material?: string[];
  inStock?: boolean;
  onSale?: boolean;
  sort?: SortKey;
  page?: number;
  pageSize?: number;
}

export interface FacetValue {
  value: string;
  label: string;
  count: number;
  swatch?: string;
}

export interface ProductFacets {
  gender: FacetValue[];
  brand: FacetValue[];
  group: FacetValue[];
  /** 현재 카테고리 기준 하위 카테고리 */
  category: FacetValue[];
  color: FacetValue[];
  size: FacetValue[];
  material: FacetValue[];
  price: { min: number; max: number };
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ProductListResult extends Paginated<ProductSummary> {
  facets: ProductFacets;
}

export interface BrandWithCount {
  id: string;
  slug: string;
  name: string;
  name_ko: string;
  is_popular: boolean;
  product_count: number;
  description: string | null;
  cover_image_url: string | null;
}

export interface CategoryNode extends Category {
  children: CategoryNode[];
}

export interface SearchSuggestion {
  products: { slug: string; name: string; brand: string; thumbnail_url: string; sale_price: number }[];
  brands: { slug: string; name: string; name_ko: string }[];
  categories: { path: string; label: string }[];
  keywords: string[];
}
