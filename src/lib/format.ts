/** 금액: 1,250,000원 */
export function formatPrice(n: number): string {
  return `${n.toLocaleString("ko-KR")}원`;
}

/** 날짜: 2026.12.19 (한국시간) */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" })
    .format(new Date(iso))
    .replace(/\.\s?/g, ".")
    .replace(/\.$/, "");
}

export function formatDateTime(iso: string): string {
  return `${formatDate(iso)} ${new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(iso))}`;
}

/** 휴대폰 자동 하이픈: 01012345678 → 010-1234-5678 */
export function formatPhone(value: string): string {
  const d = value.replace(/\D/g, "").slice(0, 11);
  if (d.length < 4) return d;
  if (d.length < 8) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
}

export function isValidPhone(value: string): boolean {
  return /^01[016789]-\d{3,4}-\d{4}$/.test(value);
}

/** 배송비 계산 — 서버/클라이언트 공용 (최종 금액은 서버에서 다시 계산) */
export function calcShippingFee(amount: number, rule: { base_fee: number; free_threshold: number }): number {
  if (amount <= 0) return 0;
  return amount >= rule.free_threshold ? 0 : rule.base_fee;
}

/** 색상이 하나뿐인 상품의 자리표시 색상값. 화면에는 색상을 보여주지 않는다. */
export const DEFAULT_COLOR = "default";

/** 장바구니·주문서의 옵션 문구. 자리표시 색상("기본")은 빼고 보여준다. */
export function optionText(color: string, colorLabel: string, size: string): string {
  return [color === DEFAULT_COLOR ? null : colorLabel, size].filter(Boolean).join(" / ");
}
