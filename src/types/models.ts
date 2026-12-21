/**
 * DB 테이블과 1:1로 대응하는 모델 타입.
 * - 필드명은 Supabase(PostgreSQL) 컬럼명과 같은 snake_case 를 사용합니다.
 * - 화면 컴포넌트에서는 이 타입을 직접 만들지 않고, 반드시 데이터 계층(@/lib/data)을 통해 받습니다.
 */

export type ID = string;
export type ISODateString = string;

export type Gender = "men" | "women" | "unisex";
export type ProductGroup = "clothing" | "bags" | "shoes" | "accessories";
export type SaleStatus = "on_sale" | "sold_out" | "hidden" | "discontinued";

/* ───────────── 브랜드 ───────────── */
export interface Brand {
  id: ID;
  slug: string;
  name: string; // 영문 표기
  name_ko: string; // 한글 표기
  description: string | null;
  country: string | null;
  logo_url: string | null; // 사용 권한이 확보된 로고만 등록
  cover_image_url: string | null;
  is_popular: boolean;
  display_order: number;
  is_active: boolean;
  created_at: ISODateString;
  updated_at: ISODateString;
}

/** 검색용 별칭 (한글/영문/약어/오타 등) */
export interface BrandAlias {
  id: ID;
  brand_id: ID;
  alias: string;
}

/* ───────────── 카테고리 (트리, 최대 4단계) ───────────── */
export interface Category {
  id: ID;
  parent_id: ID | null;
  slug: string; // 같은 부모 안에서 고유
  path: string; // 전체 경로 (예: women/bags/tote) — URL에 그대로 사용
  name: string; // 한글
  name_en: string;
  depth: 0 | 1 | 2 | 3;
  gender: Gender | null;
  group: ProductGroup | null;
  display_order: number;
  is_active: boolean;
}

/* ───────────── 상품 ───────────── */
export interface Product {
  id: ID;
  code: string; // 상품코드 (예: MO-24F-000123)
  brand_id: ID;
  name: string; // 한글 상품명
  name_en: string; // 영문 상품명
  slug: string;
  gender: Gender;
  group: ProductGroup;
  primary_category_id: ID; // 대표(최하위) 카테고리
  list_price: number; // 정상가
  sale_price: number; // 판매가
  thumbnail_url: string; // 대표 이미지
  hover_image_url: string | null;
  description: string;
  materials: string[];
  care: string | null;
  tags: string[];
  status: SaleStatus;
  is_new: boolean;
  is_best: boolean;
  is_recommended: boolean;
  /** 개발용 샘플 상품 여부 (실제 상품 등록 전까지 true, 검색엔진 노출 제외) */
  is_sample: boolean;
  /** 집계 값 (DB에서는 뷰/트리거로 관리) */
  review_count: number;
  rating_avg: number;
  sales_count: number;
  view_count: number;
  display_order: number;
  created_at: ISODateString;
  updated_at: ISODateString;
}

/** 상품 ↔ 카테고리 다대다 */
export interface ProductCategory {
  product_id: ID;
  category_id: ID;
}

export interface ProductImage {
  id: ID;
  product_id: ID;
  url: string;
  alt: string;
  kind: "gallery" | "detail";
  color_value: string | null; // 특정 색상 전용 이미지면 옵션 값
  display_order: number;
}

/** 옵션 축 (색상, 사이즈 등) */
export interface ProductOption {
  id: ID;
  product_id: ID;
  name: "color" | "size" | string;
  label: string; // 화면 표시명 (색상, 사이즈)
  values: ProductOptionValue[];
  display_order: number;
}

export interface ProductOptionValue {
  value: string; // 내부 값 (예: black, 270, M)
  label: string; // 표시 값 (예: 블랙)
  swatch?: string; // 색상 HEX
}

/** 옵션 조합(SKU)별 재고 및 가격 */
export interface ProductVariant {
  id: ID;
  product_id: ID;
  sku: string;
  options: Record<string, string>; // { color: "black", size: "M" }
  price_delta: number; // 판매가 대비 추가금
  stock: number;
  is_active: boolean;
}

/** 실측 정보 */
export interface ProductMeasurement {
  size: string;
  values: Record<string, number>; // { 총장: 70, 가슴단면: 56 } (cm)
}

/* ───────────── 컬렉션 / 기획전 ───────────── */
export type CollectionKind = "system" | "season" | "exhibition";

export interface Collection {
  id: ID;
  slug: string;
  kind: CollectionKind;
  title: string;
  title_en: string;
  subtitle: string | null;
  description: string | null;
  cover_image_url: string | null;
  /** system 컬렉션은 상품 플래그로 자동 구성 (예: new → is_new) */
  rule: "manual" | "new" | "best" | "recommended" | "sale" | "unisex";
  starts_at: ISODateString | null;
  ends_at: ISODateString | null;
  is_active: boolean;
  display_order: number;
}

export interface CollectionProduct {
  collection_id: ID;
  product_id: ID;
  display_order: number;
}

/* ───────────── 메인 페이지 ───────────── */
export interface Banner {
  id: ID;
  placement: "notice_bar" | "hero" | "promo";
  title: string;
  subtitle: string | null;
  eyebrow: string | null;
  cta_label: string | null;
  link_url: string | null;
  image_url: string | null;
  mobile_image_url: string | null;
  /** 이벤트 배너 배경색 (예: #EDE6DA) */
  bg_color: string | null;
  /** 기간·조건 등 작은 안내 문구 */
  note: string | null;
  theme: "light" | "dark";
  starts_at: ISODateString | null;
  ends_at: ISODateString | null;
  is_active: boolean;
  display_order: number;
}

export type HomepageSectionType =
  | "notice_bar"
  | "hero"
  | "category_shortcuts"
  | "popular_brands"
  | "product_carousel"
  | "product_grid"
  | "editorial"
  | "review_board"
  | "all_products"
  | "recently_viewed";

/** 메인 섹션 — 관리자 페이지에서 순서/노출/데이터 소스를 제어 */
export interface HomepageSection {
  id: ID;
  type: HomepageSectionType;
  title: string | null;
  title_en: string | null;
  subtitle: string | null;
  /** 상품 섹션의 데이터 소스 */
  source:
    | { kind: "collection"; slug: string }
    | { kind: "query"; gender?: Gender; group?: ProductGroup; sort?: SortKey }
    | null;
  limit: number;
  view_all_url: string | null;
  is_active: boolean;
  display_order: number;
}

/* ───────────── 회원 ───────────── */
export interface User {
  id: ID;
  email: string;
  name: string;
  phone: string;
  grade: "basic" | "silver" | "gold" | "vip";
  points: number;
  marketing_opt_in: boolean;
  created_at: ISODateString;
}

export interface Address {
  id: ID;
  user_id: ID;
  label: string;
  recipient: string;
  phone: string;
  zipcode: string;
  address1: string;
  address2: string;
  is_default: boolean;
}

export interface Wishlist {
  id: ID;
  user_id: ID;
  product_id: ID;
  created_at: ISODateString;
}

export interface Cart {
  id: ID;
  user_id: ID | null;
  session_id: string | null;
  updated_at: ISODateString;
}

export interface CartItem {
  id: ID;
  cart_id: ID;
  product_id: ID;
  variant_id: ID;
  quantity: number;
  created_at: ISODateString;
}

/* ───────────── 주문 ───────────── */
export type OrderStatus =
  | "pending_payment" // 주문 요청됨, 결제 대기 (프론트가 만들 수 있는 유일한 상태)
  | "paid"
  | "preparing"
  | "shipping"
  | "delivered"
  | "cancelled"
  | "return_requested"
  | "returned";

export interface Order {
  id: ID;
  order_no: string;
  user_id: ID | null;
  status: OrderStatus;
  orderer_name: string;
  orderer_phone: string;
  orderer_email: string;
  recipient: string;
  recipient_phone: string;
  zipcode: string;
  address1: string;
  address2: string;
  delivery_memo: string | null;
  items_amount: number;
  discount_amount: number;
  shipping_fee: number;
  total_amount: number;
  coupon_id: ID | null;
  points_used: number;
  payment_method: string | null;
  /** 무통장입금 입금자명 */
  depositor_name?: string | null;
  /** 무통장입금 기한 */
  payment_due_at?: string | null;
  carrier: string | null;
  tracking_no: string | null;
  created_at: ISODateString;
  updated_at: ISODateString;
}

export interface OrderItem {
  id: ID;
  order_id: ID;
  product_id: ID;
  variant_id: ID;
  brand_name: string;
  product_name: string;
  option_label: string;
  thumbnail_url: string;
  unit_price: number;
  quantity: number;
}

/* ───────────── 리뷰 / 문의 ───────────── */
export interface Review {
  id: ID;
  product_id: ID;
  user_id: ID;
  author_masked: string;
  rating: 1 | 2 | 3 | 4 | 5;
  option_label: string;
  body: string;
  image_urls: string[];
  fit: "small" | "true" | "large" | null;
  created_at: ISODateString;
}

export interface Inquiry {
  id: ID;
  kind: "product" | "one_to_one";
  product_id: ID | null;
  user_id: ID | null;
  author_masked: string;
  category: string;
  title: string;
  body: string;
  is_secret: boolean;
  answer: string | null;
  answered_at: ISODateString | null;
  created_at: ISODateString;
}

/* ───────────── 고객센터 ───────────── */
export interface Notice {
  id: ID;
  title: string;
  body: string;
  is_pinned: boolean;
  created_at: ISODateString;
}

export interface Faq {
  id: ID;
  category: string;
  question: string;
  answer: string;
  display_order: number;
}

export interface Coupon {
  id: ID;
  code: string;
  name: string;
  kind: "fixed" | "percent";
  value: number;
  min_order_amount: number;
  max_discount: number | null;
  expires_at: ISODateString;
}

/* ───────────── 사이트 설정 ───────────── */
export interface SiteSettings {
  site_name: string;
  site_name_ko: string;
  /** 로고 이미지 경로 (비워두면 쇼핑몰 이름을 글자 로고로 표시) */
  logo_url?: string;
  tagline: string;
  cs: {
    phone: string;
    email: string;
    hours: string;
    lunch: string;
    closed: string;
    channels: { label: string; url: string }[];
  };
  shipping: {
    base_fee: number;
    free_threshold: number;
    remote_area_fee: number;
    carrier: string;
    lead_time: string;
  };
  business: {
    company: string;
    ceo: string;
    registration_no: string;
    mail_order_no: string;
    address: string;
    privacy_officer: string;
  };
  social: { label: string; url: string }[];
  /** 무통장입금 계좌 */
  payment: {
    bank_name: string;
    account_no: string;
    account_holder: string;
    /** 주문 후 입금 기한 (일) */
    due_days: number;
  };
  /** 브랜드 포인트 컬러 (#RRGGBB). SALE 배지·할인율·강조에만 사용 */
  brand_color?: string;
  /** 브라우저 탭 제목·링크 미리보기(카카오톡 등) 문구와 사진 */
  seo?: {
    /** 메인 화면 탭 제목. 비우면 "쇼핑몰 이름 | 프리미엄 패션 편집숍" */
    title: string;
    /** 링크 미리보기·검색 결과에 나오는 설명 */
    description: string;
    /** 링크 미리보기 사진 (가로 1200 × 세로 630 권장) */
    og_image_url: string;
  };
}

/* ───────────── 목록 조회 ───────────── */
export type SortKey =
  | "recommended"
  | "newest"
  | "popular"
  | "price_asc"
  | "price_desc"
  | "reviews";
