import type { Order, SiteSettings } from "@/types/models";
import { formatDateTime, formatPrice } from "@/lib/format";

/** 무통장입금 안내 (입금 대기 주문에만 표시) */
export function BankTransferInfo({ order, bank }: { order: Order; bank: SiteSettings["payment"] }) {
  if (order.status !== "pending_payment") return null;
  return (
    <section className="border border-ink p-5 text-left text-sm md:p-6">
      <h2 className="mb-4 text-base font-semibold">입금 안내</h2>
      <dl className="grid grid-cols-[96px_1fr] gap-y-2.5">
        <dt className="text-warmgrey">입금 계좌</dt>
        <dd className="font-semibold">{bank.bank_name} {bank.account_no}</dd>
        <dt className="text-warmgrey">예금주</dt>
        <dd>{bank.account_holder}</dd>
        <dt className="text-warmgrey">입금 금액</dt>
        <dd className="font-semibold">{formatPrice(order.total_amount)}</dd>
        {order.depositor_name && (<><dt className="text-warmgrey">입금자명</dt><dd>{order.depositor_name}</dd></>)}
        {order.payment_due_at && (<><dt className="text-warmgrey">입금 기한</dt><dd>{formatDateTime(order.payment_due_at)}까지</dd></>)}
      </dl>
      <p className="mt-4 text-xs leading-relaxed text-warmgrey">입금자명과 금액이 주문 정보와 같아야 빠르게 확인됩니다. 기한 안에 입금되지 않으면 주문이 취소될 수 있습니다.</p>
    </section>
  );
}
