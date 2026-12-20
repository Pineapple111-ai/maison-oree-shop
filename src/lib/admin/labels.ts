import type { OrderStatus, SaleStatus } from "@/types/models";

export const ORDER_STATUS: Record<OrderStatus, { label: string; tone: "default" | "green" | "red" | "gold" | "grey" }> = {
  pending_payment: { label: "입금 대기", tone: "gold" },
  paid: { label: "결제 완료", tone: "green" },
  preparing: { label: "배송 준비", tone: "default" },
  shipping: { label: "배송 중", tone: "default" },
  delivered: { label: "배송 완료", tone: "grey" },
  cancelled: { label: "취소", tone: "red" },
  return_requested: { label: "반품 요청", tone: "red" },
  returned: { label: "반품 완료", tone: "grey" },
};

export const SALE_STATUS: Record<SaleStatus, { label: string; tone: "default" | "green" | "red" | "gold" | "grey" }> = {
  on_sale: { label: "판매중", tone: "green" },
  sold_out: { label: "품절", tone: "red" },
  hidden: { label: "숨김", tone: "grey" },
  discontinued: { label: "판매종료", tone: "grey" },
};

export const GENDER_KO = { men: "남성", women: "여성", unisex: "남녀공용" } as const;
export const GROUP_KO = { clothing: "의류", bags: "가방", shoes: "신발", accessories: "액세서리" } as const;

/** 관리자 목록 화면 마스킹 */
export function maskPhone(v: string): string {
  const d = v.replace(/\D/g, "");
  return d.length >= 10 ? `${d.slice(0, 3)}-****-${d.slice(-4)}` : "***-****-****";
}
export function maskName(n: string): string {
  const s = n.trim();
  if (s.length <= 1) return "*";
  if (s.length === 2) return `${s[0]}*`;
  return `${s[0]}${"*".repeat(s.length - 2)}${s[s.length - 1]}`;
}
