import type { Metadata } from "next";
import { content } from "@/lib/data";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "배송 안내", alternates: { canonical: "/cs/shipping" } };

export default async function ShippingPage() {
  const { shipping } = await content.getSiteSettings();
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">배송 안내</h1>
      <dl className="grid grid-cols-[110px_1fr] gap-y-4 border-t border-ink pt-6 text-sm md:grid-cols-[160px_1fr]">
        <dt className="text-warmgrey">배송사</dt><dd>{shipping.carrier}</dd>
        <dt className="text-warmgrey">배송비</dt><dd>{formatPrice(shipping.base_fee)} · {formatPrice(shipping.free_threshold)} 이상 구매 시 무료</dd>
        <dt className="text-warmgrey">도서산간</dt><dd>추가 {formatPrice(shipping.remote_area_fee)}</dd>
        <dt className="text-warmgrey">배송 기간</dt><dd>{shipping.lead_time} (주말·공휴일 제외)</dd>
        <dt className="text-warmgrey">배송 조회</dt><dd>마이페이지 &gt; 주문 내역에서 확인할 수 있습니다.</dd>
      </dl>
    </>
  );
}
