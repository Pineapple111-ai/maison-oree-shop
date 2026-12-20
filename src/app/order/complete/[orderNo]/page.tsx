import type { Metadata } from "next";
import Link from "next/link";
import { content } from "@/lib/data";
import { getViewableOrder } from "@/lib/auth/order-access";
import { getCustomer } from "@/lib/auth/customer";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { BankTransferInfo } from "@/components/order/bank-transfer-info";

export const metadata: Metadata = { title: "주문 접수", robots: { index: false } };

export default async function OrderCompletePage({ params }: PageProps<"/order/complete/[orderNo]">) {
  const { orderNo } = await params;
  const [data, settings, user] = await Promise.all([getViewableOrder(orderNo), content.getSiteSettings(), getCustomer()]);
  return (
    <div className="container-x max-w-2xl py-16 text-center md:py-24">
      <p className="eyebrow">ORDER RECEIVED</p>
      <h1 className="mt-3 text-2xl font-semibold">주문이 접수되었습니다</h1>
      <p className="mt-3 text-sm text-charcoal">주문번호 <strong className="font-semibold">{orderNo}</strong></p>
      {data ? (
        <>
          <div className="mt-10"><BankTransferInfo order={data.order} bank={settings.payment} /></div>
          <div className="mt-8 border-t border-ink text-left text-sm">
            <dl className="grid grid-cols-[120px_1fr] gap-y-3 py-6">
              <dt className="text-warmgrey">받는 분</dt><dd>{data.order.recipient} · {data.order.recipient_phone}</dd>
              <dt className="text-warmgrey">배송지</dt><dd>({data.order.zipcode}) {data.order.address1} {data.order.address2}</dd>
              <dt className="text-warmgrey">결제 금액</dt><dd className="font-semibold">{formatPrice(data.order.total_amount)}</dd>
            </dl>
            <ul className="divide-y divide-line border-t border-line">
              {data.items.map((i) => (
                <li key={i.id} className="flex justify-between py-3"><span>{i.brand_name} {i.product_name} <span className="text-warmgrey">({i.option_label} · {i.quantity}개)</span></span><span>{formatPrice(i.unit_price * i.quantity)}</span></li>
              ))}
            </ul>
          </div>
          {!user && <p className="mt-6 text-xs text-warmgrey">비회원 주문은 주문번호와 휴대폰 번호로 ‘주문조회’에서 다시 확인할 수 있습니다. 주문번호를 꼭 메모해 두세요.</p>}
        </>
      ) : (
        <p className="mt-8 text-sm text-charcoal">주문 내용은 {user ? "주문 내역" : "주문조회"}에서 확인해 주세요.</p>
      )}
      <div className="mt-10 flex justify-center gap-2">
        <Button asChild variant="outline"><Link href={user ? "/mypage/orders" : "/order-lookup"}>{user ? "주문 내역" : "주문조회"}</Link></Button>
        <Button asChild><Link href="/">쇼핑 계속하기</Link></Button>
      </div>
    </div>
  );
}
