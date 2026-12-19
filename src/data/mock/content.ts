import type {
  Address,
  Banner,
  Collection,
  CollectionProduct,
  Coupon,
  Faq,
  HomepageSection,
  Inquiry,
  Notice,
  Order,
  OrderItem,
  Review,
  User,
} from "@/types/models";
import { mockProducts } from "./products";

/* ───────── 컬렉션 / 기획전 ───────── */
export const collections: Collection[] = [
  { id: "col_new", slug: "new", kind: "system", title: "신상품", title_en: "NEW ARRIVALS", subtitle: "이번 주 새로 입고된 컬렉션", description: null, cover_image_url: null, rule: "new", starts_at: null, ends_at: null, is_active: true, display_order: 0 },
  { id: "col_best", slug: "best", kind: "system", title: "베스트", title_en: "BEST SELLERS", subtitle: "가장 많은 고객이 선택한 아이템", description: null, cover_image_url: null, rule: "best", starts_at: null, ends_at: null, is_active: true, display_order: 1 },
  { id: "col_rec", slug: "recommended", kind: "system", title: "추천 상품", title_en: "EDITOR'S PICK", subtitle: "에디터가 고른 데일리 필수 아이템", description: null, cover_image_url: null, rule: "recommended", starts_at: null, ends_at: null, is_active: true, display_order: 2 },
  { id: "col_sale", slug: "sale", kind: "system", title: "세일", title_en: "SALE", subtitle: "최대 50% 특별가", description: null, cover_image_url: null, rule: "sale", starts_at: null, ends_at: null, is_active: true, display_order: 3 },
  { id: "col_unisex", slug: "unisex", kind: "system", title: "남녀공용", title_en: "UNISEX", subtitle: "성별 구분 없이 함께 입는 아이템", description: null, cover_image_url: null, rule: "unisex", starts_at: null, ends_at: null, is_active: true, display_order: 4 },
  { id: "col_resort", slug: "resort-edit", kind: "exhibition", title: "리조트 에디트", title_en: "RESORT EDIT", subtitle: "린넨과 실크, 여행을 위한 가벼운 스타일", description: "휴양지와 도심 어디서나 어울리는 가볍고 산뜻한 아이템을 모았습니다.", cover_image_url: "/images/site/col-resort.webp", rule: "manual", starts_at: null, ends_at: null, is_active: true, display_order: 5 },
  { id: "col_pastel", slug: "soft-neutrals", kind: "exhibition", title: "소프트 뉴트럴", title_en: "SOFT NEUTRALS", subtitle: "아이보리와 베이지, 부드러운 톤의 데일리 룩", description: "계절에 상관없이 손이 가는 밝은 뉴트럴 컬러 아이템입니다.", cover_image_url: "/images/site/col-pastel.webp", rule: "manual", starts_at: null, ends_at: null, is_active: true, display_order: 6 },
  { id: "col_gift", slug: "gift-edit", kind: "exhibition", title: "기프트 에디트", title_en: "GIFT EDIT", subtitle: "소중한 사람을 위한 선물 제안", description: "지갑, 스카프, 주얼리 등 선물하기 좋은 아이템을 모았습니다.", cover_image_url: "/images/site/col-gift.webp", rule: "manual", starts_at: null, ends_at: null, is_active: true, display_order: 7 },
  { id: "col_bags", slug: "signature-bags", kind: "exhibition", title: "시그니처 백", title_en: "SIGNATURE BAGS", subtitle: "장인의 손끝에서 완성된 가죽 가방", description: "오래 들수록 멋이 깊어지는 카프스킨 가방 컬렉션.", cover_image_url: "/images/site/col-bags.webp", rule: "manual", starts_at: null, ends_at: null, is_active: true, display_order: 8 },
];

const { products } = mockProducts;
const RESORT_KEYS = ["린넨", "실크", "레더 샌들", "슬라이드", "뮬 슬리퍼", "스퀘어 선글라스", "에비에이터", "버뮤다 쇼츠", "스윔 쇼츠", "캔버스 토트", "볼캡"];
const resort = products.filter((p) => p.tags.some((t) => RESORT_KEYS.includes(t)));
const neutrals = products.filter((p) => /-(ivory|beige|white)-/.test(p.thumbnail_url) && !p.tags.some((t) => ["패딩", "코트", "니트"].includes(t)));
const gifts = products.filter((p) => p.group === "accessories");
const bags = products.filter((p) => p.group === "bags" && p.materials.some((m) => m.includes("카프스킨")));

export const collectionProducts: CollectionProduct[] = [
  ...resort.map((p, i) => ({ collection_id: "col_resort", product_id: p.id, display_order: i })),
  ...neutrals.map((p, i) => ({ collection_id: "col_pastel", product_id: p.id, display_order: i })),
  ...gifts.map((p, i) => ({ collection_id: "col_gift", product_id: p.id, display_order: i })),
  ...bags.map((p, i) => ({ collection_id: "col_bags", product_id: p.id, display_order: i })),
];

/* ───────── 배너 ───────── */
export const banners: Banner[] = [
  { id: "bn_notice_1", placement: "notice_bar", title: "신규 회원 첫 구매 10% 쿠폰 · 10만원 이상 무료배송", subtitle: null, eyebrow: null, cta_label: null, link_url: "/signup", image_url: null, mobile_image_url: null, bg_color: null, note: null, theme: "dark", starts_at: null, ends_at: null, is_active: true, display_order: 0 },
  { id: "bn_notice_2", placement: "notice_bar", title: "리조트 에디트 · 기프트 에디트 기획전 진행 중", subtitle: null, eyebrow: null, cta_label: null, link_url: "/collections/resort-edit", image_url: null, mobile_image_url: null, bg_color: null, note: null, theme: "dark", starts_at: null, ends_at: null, is_active: true, display_order: 1 },
  { id: "bn_hero_1", placement: "hero", eyebrow: "WELCOME", title: "신규 회원\n첫 구매 10% 쿠폰", subtitle: "가입 즉시 쿠폰함으로 바로 지급됩니다", note: "5만원 이상 구매 시 · 최대 5만원 할인", cta_label: "회원가입하고 받기", link_url: "/signup", image_url: "/images/site/hero-2.webp", mobile_image_url: null, bg_color: "#EDE6DA", theme: "light", starts_at: null, ends_at: null, is_active: true, display_order: 0 },
  { id: "bn_hero_2", placement: "hero", eyebrow: "WEEKLY DEAL", title: "이번 주 특가\n최대 50% 할인", subtitle: "인기 브랜드 가방·슈즈 한정 수량", note: "매주 월요일 오전 10시 오픈 · 재고 소진 시 종료", cta_label: "특가 상품 보기", link_url: "/collections/sale", image_url: "/images/site/col-bags.webp", mobile_image_url: null, bg_color: "#1F1E1C", theme: "dark", starts_at: null, ends_at: null, is_active: true, display_order: 1 },
  { id: "bn_hero_3", placement: "hero", eyebrow: "NEW IN", title: "매주 새로 입고되는\n신상품", subtitle: "34개 브랜드의 새로운 아이템을 가장 먼저", note: "매주 화·금 업데이트", cta_label: "신상품 보기", link_url: "/collections/new", image_url: "/images/site/cat-women.webp", mobile_image_url: null, bg_color: "#E3E6DE", theme: "light", starts_at: null, ends_at: null, is_active: true, display_order: 2 },
  { id: "bn_hero_4", placement: "hero", eyebrow: "REVIEW EVENT", title: "포토 리뷰 작성 시\n적립금 3,000원", subtitle: "텍스트 리뷰도 500원 적립해 드려요", note: "구매 확정 후 30일 이내 작성 · 매월 베스트 리뷰 추가 적립", cta_label: "리뷰 쓰러 가기", link_url: "/mypage/reviews", image_url: "/images/site/col-pastel.webp", mobile_image_url: null, bg_color: "#F2ECE4", theme: "light", starts_at: null, ends_at: null, is_active: true, display_order: 3 },
  { id: "bn_hero_5", placement: "hero", eyebrow: "FREE SHIPPING", title: "10만원 이상\n전 상품 무료배송", subtitle: "오후 2시 이전 결제 시 당일 출고", note: "도서산간 지역 추가 배송비 별도", cta_label: "배송 안내 보기", link_url: "/cs/shipping", image_url: "/images/site/col-resort.webp", mobile_image_url: null, bg_color: "#DDE3E8", theme: "light", starts_at: null, ends_at: null, is_active: true, display_order: 4 },
];

/* ───────── 메인 섹션 (순서·노출을 데이터로 제어) ───────── */
export const homepageSections: HomepageSection[] = [
  { id: "hs_hero", type: "hero", title: null, title_en: null, subtitle: null, source: null, limit: 5, view_all_url: null, is_active: true, display_order: 1 },
  { id: "hs_cats", type: "category_shortcuts", title: "카테고리", title_en: "SHOP BY CATEGORY", subtitle: null, source: null, limit: 8, view_all_url: null, is_active: true, display_order: 2 },
  { id: "hs_brands", type: "popular_brands", title: "입점 브랜드", title_en: "BRANDS", subtitle: null, source: null, limit: 60, view_all_url: "/brands", is_active: true, display_order: 3 },
  { id: "hs_best", type: "product_grid", title: "지금 가장 많이 찾는 상품", title_en: "TRENDING NOW", subtitle: null, source: { kind: "collection", slug: "best" }, limit: 10, view_all_url: "/collections/best", is_active: true, display_order: 4 },
  { id: "hs_new", type: "product_grid", title: "이번 주 새로 입고된 상품", title_en: "NEW ARRIVALS", subtitle: null, source: { kind: "collection", slug: "new" }, limit: 10, view_all_url: "/collections/new", is_active: true, display_order: 5 },
  { id: "hs_season", type: "editorial", title: "기획전", title_en: "EXHIBITIONS", subtitle: null, source: null, limit: 4, view_all_url: null, is_active: true, display_order: 6 },
  { id: "hs_reviews", type: "review_board", title: "구매 고객 리뷰", title_en: "REAL REVIEW", subtitle: null, source: null, limit: 10, view_all_url: null, is_active: true, display_order: 7 },
  { id: "hs_bags", type: "product_carousel", title: "가방", title_en: "BAGS", subtitle: null, source: { kind: "query", group: "bags", sort: "popular" }, limit: 12, view_all_url: "/shop/bags", is_active: true, display_order: 8 },
  { id: "hs_shoes", type: "product_carousel", title: "신발", title_en: "SHOES", subtitle: null, source: { kind: "query", group: "shoes", sort: "popular" }, limit: 12, view_all_url: "/shop/shoes", is_active: false, display_order: 9 },
  { id: "hs_men", type: "product_carousel", title: "남성", title_en: "MEN", subtitle: null, source: { kind: "query", gender: "men", sort: "popular" }, limit: 12, view_all_url: "/category/men", is_active: false, display_order: 10 },
  { id: "hs_women", type: "product_carousel", title: "여성", title_en: "WOMEN", subtitle: null, source: { kind: "query", gender: "women", sort: "popular" }, limit: 12, view_all_url: "/category/women", is_active: false, display_order: 11 },
  { id: "hs_all", type: "all_products", title: "전체 상품", title_en: "ALL PRODUCTS", subtitle: null, source: null, limit: 20, view_all_url: null, is_active: true, display_order: 12 },
  { id: "hs_recent", type: "recently_viewed", title: "최근 본 상품", title_en: "RECENTLY VIEWED", subtitle: null, source: null, limit: 10, view_all_url: "/recent", is_active: true, display_order: 13 },
];

/* ───────── 고객센터 ───────── */
export const notices: Notice[] = [
  { id: "1", title: "[안내] 연말 배송 일정 안내", body: "12월 24일(목) 오후 2시 이전 결제 완료 건까지 당일 출고됩니다.\n12월 25일은 휴무로 출고가 진행되지 않습니다.\n\n※ 본 공지는 개발용 예시입니다.", is_pinned: true, created_at: "2026-12-15T09:00:00.000Z" },
  { id: "2", title: "[이벤트] 리조트 에디트 · 기프트 에디트 오픈", body: "가벼운 리조트 스타일과 선물하기 좋은 액세서리를 모은 기획전이 오픈했습니다.", is_pinned: true, created_at: "2026-12-01T09:00:00.000Z" },
  { id: "3", title: "개인정보처리방침 개정 안내", body: "개인정보처리방침이 2026년 11월 1일자로 개정되었습니다.", is_pinned: false, created_at: "2026-10-25T09:00:00.000Z" },
  { id: "4", title: "고객센터 운영시간 변경 안내", body: "고객센터 운영시간이 평일 10:00 – 18:00 으로 변경됩니다.", is_pinned: false, created_at: "2026-09-02T09:00:00.000Z" },
  { id: "5", title: "회원 등급 혜택 개편 안내", body: "회원 등급별 적립률과 쿠폰 혜택이 개편되었습니다.", is_pinned: false, created_at: "2026-07-14T09:00:00.000Z" },
];

export const faqs: Faq[] = [
  { id: "f1", category: "주문/결제", question: "주문 후 결제 수단을 변경할 수 있나요?", answer: "결제 완료 후에는 결제 수단 변경이 어렵습니다. 주문 취소 후 다시 주문해 주세요.", display_order: 0 },
  { id: "f2", category: "주문/결제", question: "비회원으로 주문할 수 있나요?", answer: "네, 비회원 주문이 가능하며 주문번호와 휴대폰 번호로 주문조회를 할 수 있습니다.", display_order: 1 },
  { id: "f3", category: "배송", question: "배송은 얼마나 걸리나요?", answer: "결제 완료 후 2–5 영업일 이내 출고되며, 상품에 따라 다를 수 있습니다.", display_order: 2 },
  { id: "f4", category: "배송", question: "배송비는 얼마인가요?", answer: "10만원 이상 구매 시 무료배송이며, 미만일 경우 3,000원이 부과됩니다. 도서산간 지역은 추가 배송비가 발생합니다.", display_order: 3 },
  { id: "f5", category: "교환/반품", question: "교환·반품은 어떻게 신청하나요?", answer: "상품 수령 후 7일 이내 마이페이지 > 주문내역에서 신청해 주세요. 택(Tag) 제거·사용 흔적이 있는 경우 교환·반품이 어렵습니다.", display_order: 4 },
  { id: "f6", category: "교환/반품", question: "반품 배송비는 얼마인가요?", answer: "단순 변심의 경우 왕복 배송비 6,000원이 부과되며, 상품 하자의 경우 전액 당사가 부담합니다.", display_order: 5 },
  { id: "f7", category: "상품", question: "사이즈 정보는 어디에서 확인하나요?", answer: "상품 상세 페이지의 사이즈 안내 및 실측 정보 탭에서 확인할 수 있습니다.", display_order: 6 },
  { id: "f8", category: "회원", question: "적립금은 언제 지급되나요?", answer: "구매 확정 후 7일 이내 자동 지급됩니다.", display_order: 7 },
];

export const coupons: Coupon[] = [
  { id: "cp1", code: "WELCOME10", name: "신규 회원 10% 할인", kind: "percent", value: 10, min_order_amount: 50000, max_discount: 50000, expires_at: "2027-01-31T23:59:59.000Z" },
  { id: "cp2", code: "HOLIDAY20K", name: "홀리데이 2만원 할인", kind: "fixed", value: 20000, min_order_amount: 200000, max_discount: null, expires_at: "2026-12-31T23:59:59.000Z" },
];

/* ───────── 개발용 Mock 회원 (실제 인증 연동 전 UI 확인용) ───────── */
export const mockUser: User = {
  id: "user_dev",
  email: "member@example.com",
  name: "김오레",
  phone: "010-1234-5678",
  grade: "gold",
  points: 12500,
  marketing_opt_in: true,
  created_at: "2025-03-02T00:00:00.000Z",
};

export const mockAddresses: Address[] = [
  { id: "addr1", user_id: "user_dev", label: "집", recipient: "김오레", phone: "010-1234-5678", zipcode: "06000", address1: "서울특별시 강남구 테헤란로 000", address2: "101동 1001호", is_default: true },
  { id: "addr2", user_id: "user_dev", label: "회사", recipient: "김오레", phone: "010-1234-5678", zipcode: "04500", address1: "서울특별시 중구 세종대로 000", address2: "7층", is_default: false },
];

const sampleItems = products.slice(10, 16);
export const mockOrders: Order[] = [
  { id: "ord1", order_no: "261212-014", user_id: "user_dev", status: "delivered", orderer_name: "김오레", orderer_phone: "010-1234-5678", orderer_email: "member@example.com", recipient: "김오레", recipient_phone: "010-1234-5678", zipcode: "06000", address1: "서울특별시 강남구 테헤란로 000", address2: "101동 1001호", delivery_memo: "문 앞에 놓아주세요", items_amount: sampleItems[0].sale_price + sampleItems[1].sale_price, discount_amount: 0, shipping_fee: 0, total_amount: sampleItems[0].sale_price + sampleItems[1].sale_price, coupon_id: null, points_used: 0, payment_method: "신용카드", carrier: "CJ대한통운", tracking_no: "000000000000", created_at: "2026-12-12T05:10:00.000Z", updated_at: "2026-12-14T05:10:00.000Z" },
  { id: "ord2", order_no: "261217-003", user_id: "user_dev", status: "shipping", orderer_name: "김오레", orderer_phone: "010-1234-5678", orderer_email: "member@example.com", recipient: "김오레", recipient_phone: "010-1234-5678", zipcode: "06000", address1: "서울특별시 강남구 테헤란로 000", address2: "101동 1001호", delivery_memo: null, items_amount: sampleItems[2].sale_price, discount_amount: 0, shipping_fee: sampleItems[2].sale_price >= 100000 ? 0 : 3000, total_amount: sampleItems[2].sale_price + (sampleItems[2].sale_price >= 100000 ? 0 : 3000), coupon_id: null, points_used: 0, payment_method: "신용카드", carrier: "CJ대한통운", tracking_no: "000000000001", created_at: "2026-12-17T02:00:00.000Z", updated_at: "2026-12-18T02:00:00.000Z" },
  { id: "ord3", order_no: "261218-021", user_id: "user_dev", status: "preparing", orderer_name: "김오레", orderer_phone: "010-1234-5678", orderer_email: "member@example.com", recipient: "김오레", recipient_phone: "010-1234-5678", zipcode: "04500", address1: "서울특별시 중구 세종대로 000", address2: "7층", delivery_memo: null, items_amount: sampleItems[3].sale_price + sampleItems[4].sale_price, discount_amount: 0, shipping_fee: 0, total_amount: sampleItems[3].sale_price + sampleItems[4].sale_price, coupon_id: null, points_used: 0, payment_method: "신용카드", carrier: null, tracking_no: null, created_at: "2026-12-18T07:30:00.000Z", updated_at: "2026-12-18T07:30:00.000Z" },
];

export const mockOrderItems: OrderItem[] = [
  [0, 0], [0, 1], [1, 2], [2, 3], [2, 4],
].map(([o, p], i) => {
  const prod = sampleItems[p];
  const variant = mockProducts.variants.find((v) => v.product_id === prod.id)!;
  return {
    id: `oi${i}`,
    order_id: mockOrders[o].id,
    product_id: prod.id,
    variant_id: variant.id,
    brand_name: "",
    product_name: prod.name,
    option_label: `${variant.options.color} / ${variant.options.size}`,
    thumbnail_url: prod.thumbnail_url,
    unit_price: prod.sale_price,
    quantity: 1,
  };
});

/* ───────── 리뷰 / 문의 (상품별로 결정적으로 생성) ───────── */
const REVIEW_BODIES = [
  "소재가 정말 부드럽고 마감이 깔끔합니다. 사진보다 실물이 더 고급스러워요.",
  "사이즈는 평소 입던 대로 선택했는데 잘 맞습니다. 포장도 꼼꼼했어요.",
  "색감이 차분해서 어디에나 잘 어울립니다. 재구매 의사 있습니다.",
  "배송이 빨랐고 상품 상태도 완벽했습니다.",
  "생각보다 조금 크게 나온 편이라 한 사이즈 작게 추천드려요.",
  "선물용으로 구매했는데 받는 분이 아주 만족하셨습니다.",
];
const NAMES = ["김*희", "이*준", "박*연", "최*우", "정*아", "강*민", "윤*서", "한*진"];

export function reviewsFor(productId: string, count: number): Review[] {
  const n = Math.min(count, 6);
  const seed = Number(productId.replace(/\D/g, "")) || 1;
  return Array.from({ length: n }, (_, i) => ({
    id: `${productId}_rv_${i}`,
    product_id: productId,
    user_id: "user_x",
    author_masked: NAMES[(seed + i) % NAMES.length],
    rating: (5 - ((seed + i) % 3 === 0 ? 1 : 0)) as Review["rating"],
    option_label: "",
    body: REVIEW_BODIES[(seed + i) % REVIEW_BODIES.length],
    image_urls: [],
    fit: (["true", "true", "large", "small"] as const)[(seed + i) % 4],
    created_at: new Date(Date.UTC(2026, 11, 15) - (i * 5 + (seed % 7)) * 86400000).toISOString(),
  }));
}

export function inquiriesFor(productId: string): Inquiry[] {
  const seed = Number(productId.replace(/\D/g, "")) || 1;
  if (seed % 3 === 0) return [];
  return [
    { id: `${productId}_q1`, kind: "product", product_id: productId, user_id: null, author_masked: NAMES[seed % NAMES.length], category: "사이즈", title: "사이즈 문의드립니다", body: "평소 M 사이즈를 입는데 어떤 사이즈가 맞을까요?", is_secret: false, answer: "안녕하세요 고객님, 정사이즈로 제작되어 평소 사이즈 선택을 권해드립니다.", answered_at: "2026-12-10T03:00:00.000Z", created_at: "2026-12-09T12:00:00.000Z" },
    { id: `${productId}_q2`, kind: "product", product_id: productId, user_id: null, author_masked: NAMES[(seed + 3) % NAMES.length], category: "재입고", title: "비밀글입니다", body: "", is_secret: true, answer: null, answered_at: null, created_at: "2026-12-16T12:00:00.000Z" },
  ];
}

export const mockMyInquiries: Inquiry[] = [
  { id: "mq1", kind: "one_to_one", product_id: null, user_id: "user_dev", author_masked: "김*레", category: "배송", title: "배송 일정 문의", body: "주문한 상품이 언제 출고되나요?", is_secret: true, answer: "내일 출고 예정입니다. 감사합니다.", answered_at: "2026-12-18T03:00:00.000Z", created_at: "2026-12-17T10:00:00.000Z" },
  { id: "mq2", kind: "product", product_id: products[12].id, user_id: "user_dev", author_masked: "김*레", category: "상품", title: "소재 문의", body: "안감 소재가 궁금합니다.", is_secret: false, answer: null, answered_at: null, created_at: "2026-12-18T10:00:00.000Z" },
];

export const popularKeywords = ["캐시미어 코트", "숄더백", "로퍼", "카드지갑", "니트", "스니커즈", "실크 스카프", "토트백", "패딩", "선글라스"];


/** 메인 카테고리 바로가기 (관리자에서 편집 가능하도록 데이터로 분리) */
export const categoryShortcuts = [
  { label: "남성", label_en: "MEN", href: "/category/men", image_url: "/images/site/cat-men.webp" },
  { label: "여성", label_en: "WOMEN", href: "/category/women", image_url: "/images/site/cat-women.webp" },
  { label: "의류", label_en: "CLOTHING", href: "/shop/clothing", image_url: "/images/site/cat-clothing.webp" },
  { label: "가방", label_en: "BAGS", href: "/shop/bags", image_url: "/images/site/cat-bags.webp" },
  { label: "신발", label_en: "SHOES", href: "/shop/shoes", image_url: "/images/site/cat-shoes.webp" },
  { label: "액세서리", label_en: "ACCESSORIES", href: "/shop/accessories", image_url: "/images/site/cat-accessories.webp" },
  { label: "신상품", label_en: "NEW", href: "/collections/new", image_url: "/images/site/cat-new.webp" },
  { label: "세일", label_en: "SALE", href: "/collections/sale", image_url: "/images/site/cat-sale.webp" },
];
