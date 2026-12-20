import type { Metadata } from "next";
import Link from "next/link";
import { adminDb } from "@/lib/admin/db";
import { ORDER_STATUS, maskName, maskPhone } from "@/lib/admin/labels";
import { formatDateTime, formatPrice } from "@/lib/format";
import type { Order } from "@/types/models";
import { Badge, Empty, PageHeader, Pager, Table, inputCls } from "@/components/admin/ui";
import { AdminForm, SubmitButton } from "@/components/admin/admin-form";
import { bulkOrderStatus } from "./actions";

export const metadata: Metadata = { title: "주문 관리" };
const PAGE_SIZE = 50;

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const { db } = await adminDb();
  let q = db.from("orders").select("*", { count: "exact" }).order("created_at", { ascending: false }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (sp.status === "open") q = q.in("status", ["pending_payment", "paid", "preparing"]);
  else if (sp.status) q = q.eq("status", sp.status);
  if (sp.q) {
    const t = sp.q.replace(/[%,()]/g, " ").trim();
    q = q.or(`order_no.ilike.%${t}%,orderer_name.ilike.%${t}%,orderer_phone.ilike.%${t}%,recipient.ilike.%${t}%`);
  }
  const { data, count } = await q;
  const orders = (data ?? []) as Order[];
  const total = count ?? 0;
  const href = (p: number) => {
    const u = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]);
    u.set("page", String(p));
    return `/admin/orders?${u}`;
  };
  return (
    <>
      <PageHeader title="주문 관리" desc={`총 ${total.toLocaleString()}건 · 현재는 결제 연동 전이라 모든 주문이 '입금 대기'로 들어옵니다.`} />
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={sp.q} placeholder="주문번호·이름·휴대폰" className={inputCls + " w-full sm:w-64"} />
        <select name="status" defaultValue={sp.status ?? ""} className={inputCls + " w-auto"}>
          <option value="">전체 상태</option>
          <option value="open">처리할 주문</option>
          {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <button className="h-10 bg-ink px-4 text-[13px] text-white">검색</button>
      </form>
      {orders.length ? (
        <AdminForm action={bulkOrderStatus}>
          <div className="mb-2 flex flex-wrap gap-2">
            <select name="status" defaultValue="" className={inputCls + " w-auto"}>
              <option value="">선택한 주문을…</option>
              {Object.entries(ORDER_STATUS).filter(([k]) => k !== "shipping").map(([k, v]) => <option key={k} value={k}>{v.label}(으)로</option>)}
            </select>
            <SubmitButton variant="outline" confirm="선택한 주문의 상태를 바꿀까요?">적용</SubmitButton>
          </div>
          <Table>
            <thead><tr><th className="w-8"></th><th>주문번호</th><th>주문일시</th><th>주문자</th><th>연락처</th><th className="text-right">결제금액</th><th>결제수단</th><th>상태</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><input type="checkbox" name="ids" value={o.id} className="size-4 accent-ink" aria-label="선택" /></td>
                  <td><Link href={`/admin/orders/${o.id}`} className="font-medium hover:underline">{o.order_no}</Link></td>
                  <td className="whitespace-nowrap">{formatDateTime(o.created_at)}</td>
                  <td>{maskName(o.orderer_name)}</td>
                  <td className="whitespace-nowrap">{maskPhone(o.orderer_phone)}</td>
                  <td className="text-right tabular-nums">{formatPrice(o.total_amount)}</td>
                  <td>{o.payment_method}</td>
                  <td><Badge tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Badge></td>
                </tr>
              ))}
            </tbody>
          </Table>
        </AdminForm>
      ) : (
        <Empty>주문이 없습니다.</Empty>
      )}
      <Pager page={page} totalPages={Math.ceil(total / PAGE_SIZE)} makeHref={href} />
    </>
  );
}
