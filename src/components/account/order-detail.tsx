import Image from "next/image";
import type { Order, OrderItem } from "@/types/models";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import { formatDateTime, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

const STEPS = ["paid", "preparing", "shipping", "delivered"] as const;

export function OrderDetail({ order, items }: { order: Order; items: OrderItem[] }) {
  const stepIndex = STEPS.indexOf(order.status as (typeof STEPS)[number]);
  return (
    <div className="space-y-10">
      <div>
        <p className="text-sm text-warmgrey">주문번호 {order.order_no} · {formatDateTime(order.created_at)}</p>
        <p className="mt-1 text-lg font-semibold">{ORDER_STATUS_LABELS[order.status]}</p>
      </div>
      <ol className="grid grid-cols-4 text-center text-xs">
        {STEPS.map((s, i) => (
          <li key={s} className={cn("border-t-2 pt-3", i <= stepIndex ? "border-ink font-medium" : "border-line text-mute")}>{ORDER_STATUS_LABELS[s]}</li>
        ))}
      </ol>
      {order.tracking_no && (
        <p className="bg-ivory p-4 text-sm">{order.carrier} 운송장 {order.tracking_no} <span className="text-xs text-warmgrey">(배송조회 API는 추후 연동)</span></p>
      )}
      <section>
        <h2 className="mb-3 border-b border-ink pb-3 text-base font-semibold">주문 상품</h2>
        <ul className="divide-y divide-line">
          {items.map((i) => (
            <li key={i.id} className="flex gap-4 py-4">
              <span className="relative aspect-[4/5] w-16 shrink-0 bg-ivory"><Image src={i.thumbnail_url} alt="" fill sizes="64px" className="object-cover" /></span>
              <div className="flex-1 text-sm">
                <p className="text-xs font-semibold">{i.brand_name}</p>
                <p>{i.product_name}</p>
                <p className="text-xs text-warmgrey">{i.option_label} · {i.quantity}개</p>
              </div>
              <span className="text-sm font-semibold">{formatPrice(i.unit_price * i.quantity)}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="mb-3 border-b border-ink pb-3 text-base font-semibold">배송지</h2>
          <p className="text-sm leading-relaxed">{order.recipient} · {order.recipient_phone}<br />({order.zipcode}) {order.address1} {order.address2}{order.delivery_memo && <><br /><span className="text-warmgrey">{order.delivery_memo}</span></>}</p>
        </div>
        <div>
          <h2 className="mb-3 border-b border-ink pb-3 text-base font-semibold">결제 정보</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-charcoal">상품 금액</dt><dd>{formatPrice(order.items_amount)}</dd></div>
            <div className="flex justify-between"><dt className="text-charcoal">할인</dt><dd>-{formatPrice(order.discount_amount)}</dd></div>
            <div className="flex justify-between"><dt className="text-charcoal">배송비</dt><dd>{formatPrice(order.shipping_fee)}</dd></div>
            <div className="flex justify-between border-t border-line pt-2 font-semibold"><dt>합계</dt><dd>{formatPrice(order.total_amount)}</dd></div>
          </dl>
        </div>
      </section>
    </div>
  );
}
