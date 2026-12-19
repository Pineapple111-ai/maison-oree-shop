import Link from "next/link";
import type { Order } from "@/types/models";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/format";

export function OrderList({ orders }: { orders: Order[] }) {
  if (!orders.length) return <p className="py-16 text-center text-sm text-warmgrey">주문 내역이 없습니다.</p>;
  return (
    <ul className="divide-y divide-line border-t border-ink">
      {orders.map((o) => (
        <li key={o.id}>
          <Link href={`/mypage/orders/${o.order_no}`} className="flex items-center justify-between gap-4 py-4 hover:bg-ivory/60">
            <div className="text-sm">
              <p className="font-medium">{o.order_no}</p>
              <p className="mt-0.5 text-xs text-warmgrey">{formatDate(o.created_at)}</p>
            </div>
            <div className="text-right text-sm">
              <p className="font-semibold">{formatPrice(o.total_amount)}</p>
              <p className="mt-0.5 text-xs text-champagne-deep">{ORDER_STATUS_LABELS[o.status]}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
