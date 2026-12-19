import Link from "next/link";
import { adminDb } from "@/lib/admin/db";
import { isSupabaseDataReady } from "@/lib/supabase/admin";
import { DATA_SOURCE } from "@/lib/data";
import { ORDER_STATUS, maskName } from "@/lib/admin/labels";
import { formatDateTime, formatPrice } from "@/lib/format";
import type { Order } from "@/types/models";
import { Badge, Card, PageHeader, Table } from "@/components/admin/ui";
import { AdminForm, SubmitButton } from "@/components/admin/admin-form";
import { refreshShopAction, seedAction } from "./actions";

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{ seeded?: string }> }) {
  const { seeded } = await searchParams;
  const { admin, db } = await adminDb();
  const head = { count: "exact" as const, head: true };
  const [products, onSale, pending, unanswered, recent] = await Promise.all([
    db.from("products").select("id", head),
    db.from("products").select("id", head).eq("status", "on_sale"),
    db.from("orders").select("id", head).in("status", ["pending_payment", "paid", "preparing"]),
    db.from("inquiries").select("id", head).is("answer", null),
    db.from("orders").select("*").order("created_at", { ascending: false }).limit(8),
  ]);
  const productCount = products.count ?? 0;
  const orders = (recent.data ?? []) as Order[];

  const stats = [
    { label: "전체 상품", value: productCount, href: "/admin/products" },
    { label: "판매중 상품", value: onSale.count ?? 0, href: "/admin/products?status=on_sale" },
    { label: "처리할 주문", value: pending.count ?? 0, href: "/admin/orders?status=open" },
    { label: "답변 대기 문의", value: unanswered.count ?? 0, href: "/admin/inquiries?filter=open" },
  ];

  return (
    <>
      <PageHeader title={`안녕하세요, ${admin.display_name}님`} desc="오늘 처리할 일을 한눈에 확인하세요." />

      {seeded && <p className="mb-4 border border-success/30 bg-success/5 px-4 py-3 text-[13px] text-success">샘플 데이터를 DB에 넣었습니다. 이제 각 메뉴에서 수정해 보세요.</p>}

      {(DATA_SOURCE !== "supabase" || !isSupabaseDataReady) && (
        <Card className="mb-6 border-champagne bg-champagne/5" title="쇼핑몰 화면이 아직 DB와 연결되지 않았습니다">
          <p className="text-[13px] leading-relaxed text-charcoal">
            여기서 저장한 내용이 쇼핑몰에 보이려면 Netlify 환경변수에 <b>SUPABASE_SECRET_KEY</b>를 넣고 다시 배포해야 합니다. 지금 쇼핑몰은 개발용 Mock 데이터를 보여주고 있습니다.
          </p>
        </Card>
      )}

      {productCount === 0 && (
        <Card className="mb-6" title="DB가 비어 있습니다" desc="지금 쇼핑몰에 보이는 샘플 브랜드·상품·배너를 DB로 옮겨 바로 수정해 볼 수 있습니다. 샘플 상품은 [샘플] 표시가 유지됩니다.">
          {admin.role === "owner" ? (
            <AdminForm action={seedAction}>
              <SubmitButton confirm="샘플 데이터를 DB에 넣을까요? (1분 정도 걸립니다)">샘플 데이터 불러오기</SubmitButton>
            </AdminForm>
          ) : (
            <p className="text-[13px] text-warmgrey">대표(owner) 계정만 실행할 수 있습니다.</p>
          )}
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="border border-line bg-white p-4 hover:border-ink">
            <p className="text-[12px] text-warmgrey">{s.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{s.value.toLocaleString()}</p>
          </Link>
        ))}
      </div>

      <Card className="mt-6" title="최근 주문" actions={<Link href="/admin/orders" className="text-[13px] text-warmgrey hover:text-ink">전체 보기</Link>}>
        {orders.length ? (
          <Table>
            <thead><tr><th>주문번호</th><th>주문일시</th><th>주문자</th><th className="text-right">결제금액</th><th>상태</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><Link href={`/admin/orders/${o.id}`} className="font-medium hover:underline">{o.order_no}</Link></td>
                  <td>{formatDateTime(o.created_at)}</td>
                  <td>{maskName(o.orderer_name)}</td>
                  <td className="text-right tabular-nums">{formatPrice(o.total_amount)}</td>
                  <td><Badge tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Badge></td>
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <p className="text-[13px] text-warmgrey">아직 주문이 없습니다.</p>
        )}
      </Card>

      <Card className="mt-6" title="쇼핑몰 화면 새로 고침" desc="저장하면 자동으로 반영됩니다. 혹시 바로 안 보이면 눌러 주세요.">
        <AdminForm action={refreshShopAction}><SubmitButton variant="outline">지금 반영하기</SubmitButton></AdminForm>
      </Card>
    </>
  );
}
