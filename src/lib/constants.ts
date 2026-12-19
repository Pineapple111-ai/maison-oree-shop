import type { Gender, OrderStatus, ProductGroup, SortKey } from "@/types/models";

/** 시스템 enum 표시명 (데이터가 아닌 고정 코드값의 라벨) */
export const GENDER_LABELS: Record<Gender, { ko: string; en: string }> = {
  men: { ko: "남성", en: "MEN" },
  women: { ko: "여성", en: "WOMEN" },
  unisex: { ko: "남녀공용", en: "UNISEX" },
};

export const GROUP_LABELS: Record<ProductGroup, { ko: string; en: string }> = {
  clothing: { ko: "의류", en: "CLOTHING" },
  bags: { ko: "가방", en: "BAGS" },
  shoes: { ko: "신발", en: "SHOES" },
  accessories: { ko: "액세서리", en: "ACCESSORIES" },
};

export const PRODUCT_GROUPS = Object.keys(GROUP_LABELS) as ProductGroup[];

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "recommended", label: "추천순" },
  { value: "newest", label: "신상품순" },
  { value: "popular", label: "인기순" },
  { value: "price_asc", label: "낮은 가격순" },
  { value: "price_desc", label: "높은 가격순" },
  { value: "reviews", label: "리뷰 많은 순" },
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: "결제 대기",
  paid: "결제 완료",
  preparing: "상품 준비중",
  shipping: "배송중",
  delivered: "배송 완료",
  cancelled: "주문 취소",
  return_requested: "반품 요청",
  returned: "반품 완료",
};

export const PAGE_SIZE = 40;
