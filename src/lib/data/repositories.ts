/**
 * 데이터 접근 계층 인터페이스.
 * 화면은 이 인터페이스만 사용합니다. Mock → Supabase 전환 시 구현체만 교체합니다.
 */
import type {
  Address,
  Banner,
  Collection,
  Coupon,
  Faq,
  HomepageSection,
  Inquiry,
  Notice,
  Order,
  OrderItem,
  Review,
  SiteSettings,
  User,
} from "@/types/models";
import type {
  BrandWithCount,
  CategoryNode,
  Paginated,
  ProductDetail,
  ProductListResult,
  ProductQuery,
  ProductSummary,
  SearchSuggestion,
} from "@/types/view";
import type { Brand, Category } from "@/types/models";

export interface CatalogRepository {
  getCategoryTree(): Promise<CategoryNode[]>;
  getCategoryByPath(path: string): Promise<Category | null>;
  getCategoryBreadcrumbs(categoryId: string): Promise<Category[]>;
  getBrands(): Promise<BrandWithCount[]>;
  getBrandBySlug(slug: string): Promise<Brand | null>;
  listProducts(query: ProductQuery): Promise<ProductListResult>;
  getProductBySlug(slug: string): Promise<ProductDetail | null>;
  getProductSummariesByIds(ids: string[]): Promise<ProductSummary[]>;
  getRelatedProducts(productId: string, kind: "brand" | "category" | "styling", limit: number): Promise<ProductSummary[]>;
  getCollection(slug: string): Promise<Collection | null>;
  listCollections(kind?: Collection["kind"]): Promise<Collection[]>;
  /** sitemap 용 — 페이지 단위로 가져옵니다 */
  listProductSlugs(page: number, pageSize: number): Promise<Paginated<{ slug: string; updated_at: string }>>;
  suggest(q: string): Promise<SearchSuggestion>;
  similarKeywords(q: string): Promise<string[]>;
}

export interface ContentRepository {
  getSiteSettings(): Promise<SiteSettings>;
  getBanners(placement: Banner["placement"]): Promise<Banner[]>;
  getHomepageSections(): Promise<HomepageSection[]>;
  getNotices(page: number, pageSize: number): Promise<Paginated<Notice>>;
  getNotice(id: string): Promise<Notice | null>;
  getFaqs(): Promise<Faq[]>;
  getPopularKeywords(): Promise<string[]>;
  getCategoryShortcuts(): Promise<{ label: string; label_en: string; href: string; image_url: string }[]>;
  getReviews(productId: string, page: number, pageSize: number): Promise<Paginated<Review>>;
  getProductInquiries(productId: string): Promise<Inquiry[]>;
  /** 메인 리뷰 게시판용 최신 리뷰 */
  getRecentReviews(limit: number): Promise<Review[]>;
}

/** 회원 정보. Supabase 사용 시 로그인 세션 기준, Mock 사용 시 개발용 회원. */
export interface AccountRepository {
  getCurrentUser(): Promise<User | null>;
  getAddresses(userId: string): Promise<Address[]>;
  getOrders(userId: string): Promise<Order[]>;
  getOrder(orderNo: string): Promise<{ order: Order; items: OrderItem[] } | null>;
  getCoupons(userId: string): Promise<Coupon[]>;
  getInquiries(userId: string): Promise<Inquiry[]>;
}

export interface CreateOrderInput {
  items: { productId: string; variantId: string; quantity: number }[];
  orderer: { name: string; phone: string; email: string };
  shipping: { recipient: string; phone: string; zipcode: string; address1: string; address2: string; memo: string };
  couponCode: string | null;
  /** 무통장입금 입금자명 */
  depositorName: string;
}

export type CreateOrderResult =
  | { ok: true; orderNo: string }
  | { ok: false; error: string };

export interface OrderRepository {
  /**
   * 주문 "요청"만 생성합니다 (status = pending_payment).
   * 금액은 서버에서 상품·재고 기준으로 다시 계산하며, 클라이언트 금액은 신뢰하지 않습니다.
   * 결제 확정은 추후 결제사 승인 + 서버 검증(웹훅) 단계에서만 이루어집니다.
   */
  createOrderRequest(input: CreateOrderInput, userId: string | null): Promise<CreateOrderResult>;
}
