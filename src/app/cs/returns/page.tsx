import type { Metadata } from "next";

export const metadata: Metadata = { title: "교환 및 반품 안내", alternates: { canonical: "/cs/returns" } };

export default function ReturnsPage() {
  return (
    <div className="text-sm leading-relaxed text-charcoal">
      <h1 className="mb-6 text-xl font-semibold text-ink">교환 및 반품 안내</h1>
      <div className="space-y-8 border-t border-ink pt-6">
        <section><h2 className="mb-2 font-semibold text-ink">신청 기간</h2><p>상품 수령일로부터 7일 이내에 마이페이지 또는 1:1 문의로 신청해 주세요.</p></section>
        <section><h2 className="mb-2 font-semibold text-ink">교환·반품이 불가한 경우</h2>
          <ul className="list-disc space-y-1 pl-5"><li>택(Tag), 라벨, 보증서 등이 제거되었거나 분실된 경우</li><li>착용·사용 흔적, 향수·화장품 오염이 있는 경우</li><li>주문 제작 상품, 시간 경과로 재판매가 어려운 경우</li></ul></section>
        <section><h2 className="mb-2 font-semibold text-ink">배송비</h2><p>단순 변심: 왕복 배송비 고객 부담 · 상품 하자 및 오배송: 전액 당사 부담</p></section>
        <section><h2 className="mb-2 font-semibold text-ink">환불</h2><p>반품 상품 입고 및 검수 완료 후 3영업일 이내 결제 수단으로 환불됩니다.</p></section>
      </div>
    </div>
  );
}
