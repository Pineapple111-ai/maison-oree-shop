import { notFound } from "next/navigation";
import Link from "next/link";
import { adminDb } from "@/lib/admin/db";
import { ORDER_STATUS } from "@/lib/admin/labels";
import { formatDateTime, formatPrice } from "@/lib/format";
import type { Order, OrderItem } from "@/types/models";
import { Badge, Card, F, PageHeader, inputCls, textareaCls } from "@/components/admin/ui";
import { AdminForm, SubmitButton } from "@/components/admin/admin-form";
import { updateOrder } from "../actions";

const CARRIERS = ["CJ대한통운", "한진택배", "롯데택배", "우체국택배", "로젠택배", "경동택배", "직접 배송"];

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db } = await adminDb();
  const { data } = await db.from("orders").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const o = data as Order & { admin_memo: string | null };
  const { data: itemRows } = await db.from("order_items").select("*").eq("order_id", id);
  const items = (itemRows ?? []) as OrderItem[];
  const rows: [string, React.ReactNode][] = [
    ["주문자", `${o.orderer_name} · ${o.orderer_phone}${o.orderer_email ? ` · ${o.orderer_email}` : ""}`],
    ["받는 분", `${o.recipient} · ${o.recipient_phone}`],
    ["주소", `(${o.zipcode}) ${o.address1} ${o.address2}`],
    ["배송 메모", o.delivery_memo ?? "-"],
    ["결제수단", o.payment_method ?? "-"],
    ["입금자명", o.depositor_name ?? "-"],
    ["입금 기한", o.payment_due_at ? formatDateTime(o.payment_due_at) : "-"],
    ["회원", o.user_id ? "회원 주문" : "비회원 주문"],
  ];
  return (
    <>
      <PageHeader title={`주문 ${o.order_no}`} desc={formatDateTime(o.created_at)} actions={<Link href="/admin/orders" className="text-[13px] text-warmgrey hover:text-ink">← 목록</Link>} />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Card title="주문 상품">
            <ul className="divide-y divide-line">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-3 py-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {i.thumbnail_url ? <img src={i.thumbnail_url} alt="" className="size-14 object-cover" /> : <span className="size-14 bg-ivory" />}
                  <div className="min-w-0 flex-1 text-[13px]">
                    <p className="text-warmgrey">{i.brand_name}</p>
                    <p className="font-medium">{i.product_name}</p>
                    <p className="text-warmgrey">{i.option_label} · {i.quantity}개</p>
                  </div>
                  <p className="text-[13px] tabular-nums">{formatPrice(i.unit_price * i.quantity)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1 border-t border-line pt-3 text-[13px]">
              <div className="flex justify-between"><dt>상품 금액</dt><dd className="tabular-nums">{formatPrice(o.items_amount)}</dd></div>
              <div className="flex justify-between"><dt>할인</dt><dd className="tabular-nums">-{formatPrice(o.discount_amount)}</dd></div>
              <div className="flex justify-between"><dt>배송비</dt><dd className="tabular-nums">{formatPrice(o.shipping_fee)}</dd></div>
              <div className="flex justify-between text-[15px] font-semibold"><dt>결제 금액</dt><dd className="tabular-nums">{formatPrice(o.total_amount)}</dd></div>
            </dl>
          </Card>
          <Card title="주문자 · 배송 정보">
            <dl className="space-y-2 text-[13px]">
              {rows.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[88px_1fr] gap-2"><dt className="text-warmgrey">{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </Card>
        </div>
        <Card title="처리" actions={<Badge tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Badge>}>
          <AdminForm action={updateOrder.bind(null, o.id)} className="space-y-3">
            <F label="주문 상태">
              <select name="status" defaultValue={o.status} className={inputCls}>
                {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </F>
            <F label="택배사">
              <select name="carrier" defaultValue={o.carrier ?? "CJ대한통운"} className={inputCls}>
                {CARRIERS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </F>
            <F label="송장번호"><input name="tracking_no" defaultValue={o.tracking_no ?? ""} inputMode="numeric" className={inputCls} /></F>
            <F label="관리자 메모" hint="고객에게 보이지 않습니다"><textarea name="admin_memo" defaultValue={o.admin_memo ?? ""} className={textareaCls + " min-h-20"} /></F>
            <SubmitButton className="w-full">저장</SubmitButton>
          </AdminForm>
        </Card>
      </div>
    </>
  );
}
