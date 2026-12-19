import type { Metadata } from "next";
import Link from "next/link";
import { account } from "@/lib/data";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { DevNotice } from "@/components/ui/misc";

export const metadata: Metadata = { title: "주문 접수", robots: { index: false } };

export default async function OrderCompletePage({ params }: PageProps<"/order/complete/[orderNo]">) {
  const { orderNo } = await params;
  const data = await account.getOrder(orderNo);
  return (
    <div className="container-x max-w-2xl py-16 text-center md:py-24">
      <p className="eyebrow">ORDER RECEIVED</p>
      <h1 className="mt-3 text-2xl font-semibold">주문 요청이 접수되었습니다</h1>
      <p className="mt-3 text-sm text-charcoal">주문번호 <strong className="font-semibold">{orderNo}</strong></p>
      {data && (
        <div className="mt-10 border-t border-ink text-left text-sm">
          <dl className="grid grid-cols-[120px_1fr] gap-y-3 py-6">
            <dt className="text-warmgrey">주문 상태</dt><dd className="font-medium">{ORDER_STATUS_LABELS[data.order.status]}</dd>
            <dt className="text-warmgrey">받는 분</dt><dd>{data.order.recipient} · {data.order.recipient_phone}</dd>
            <dt className="text-warmgrey">배송지</dt><dd>({data.order.zipcode}) {data.order.address1} {data.order.address2}</dd>
            <dt className="text-warmgrey">결제 예정 금액</dt><dd className="font-semibold">{formatPrice(data.order.total_amount)}</dd>
          </dl>
          <ul className="divide-y divide-line border-t border-line">
            {data.items.map((i) => (
              <li key={i.id} className="flex justify-between py-3"><span>{i.brand_name} {i.product_name} <span className="text-warmgrey">({i.option_label} · {i.quantity}개)</span></span><span>{formatPrice(i.unit_price * i.quantity)}</span></li>
            ))}
          </ul>
        </div>
      )}
      <DevNotice className="mt-8 text-left">결제 시스템 연동 전이므로 결제는 진행되지 않았습니다. 실제 운영 시 결제사 승인과 서버 검증이 완료된 뒤에만 ‘결제 완료’로 바뀝니다.</DevNotice>
      <div className="mt-10 flex justify-center gap-2">
        <Button asChild variant="outline"><Link href="/mypage/orders">주문 내역</Link></Button>
        <Button asChild><Link href="/">쇼핑 계속하기</Link></Button>
      </div>
    </div>
  );
}
