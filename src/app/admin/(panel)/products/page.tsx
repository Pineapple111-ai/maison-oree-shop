import type { Metadata } from "next";
import Link from "next/link";
import { adminDb } from "@/lib/admin/db";
import { SALE_STATUS } from "@/lib/admin/labels";
import { formatPrice } from "@/lib/format";
import type { SaleStatus } from "@/types/models";
import { Badge, Empty, LinkButton, PageHeader, Pager, Table, inputCls } from "@/components/admin/ui";
import { AdminForm, SubmitButton } from "@/components/admin/admin-form";
import { bulkProductAction } from "./actions";

export const metadata: Metadata = { title: "상품 관리" };
const PAGE_SIZE = 50;

type Row = { id: string; code: string; name: string; thumbnail_url: string; sale_price: number; list_price: number; status: SaleStatus; is_new: boolean; is_best: boolean; is_recommended: boolean; is_sample: boolean; updated_at: string; brands: { name: string } | null; product_variants: { stock: number }[] };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const { db } = await adminDb();
  const { data: brands } = await db.from("brands").select("id, name").order("name");

  let q = db
    .from("products")
    .select("id, code, name, thumbnail_url, sale_price, list_price, status, is_new, is_best, is_recommended, is_sample, updated_at, brands(name), product_variants(stock)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (sp.q) {
    const term = sp.q.replace(/[%,()]/g, " ").trim();
    q = q.or(`name.ilike.%${term}%,code.ilike.%${term}%,name_en.ilike.%${term}%`);
  }
  if (sp.brand) q = q.eq("brand_id", sp.brand);
  if (sp.status) q = q.eq("status", sp.status);
  if (sp.sample === "1") q = q.eq("is_sample", true);
  if (sp.sample === "0") q = q.eq("is_sample", false);
  const { data, count } = await q;
  const rows = (data ?? []) as unknown as Row[];
  const total = count ?? 0;

  const href = (p: number) => {
    const u = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]);
    u.set("page", String(p));
    return `/admin/products?${u}`;
  };

  return (
    <>
      <PageHeader
        title="상품 관리"
        desc={`총 ${total.toLocaleString()}개`}
        actions={<><LinkButton href="/admin/products/photos" variant="outline">사진 일괄등록</LinkButton><LinkButton href="/admin/products/prices" variant="outline">엑셀 가격 수정</LinkButton><LinkButton href="/admin/products/import" variant="outline">CSV 일괄 등록</LinkButton><LinkButton href="/admin/products/new">+ 상품 등록</LinkButton></>}
      />
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={sp.q} placeholder="상품명·상품코드 검색" className={inputCls + " w-full sm:w-64"} />
        <select name="brand" defaultValue={sp.brand ?? ""} className={inputCls + " w-auto"}>
          <option value="">전체 브랜드</option>
          {(brands ?? []).map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <select name="status" defaultValue={sp.status ?? ""} className={inputCls + " w-auto"}>
          <option value="">전체 상태</option>
          {Object.entries(SALE_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <select name="sample" defaultValue={sp.sample ?? ""} className={inputCls + " w-auto"}>
          <option value="">샘플 포함</option>
          <option value="1">샘플만</option>
          <option value="0">실제 상품만</option>
        </select>
        <button className="h-10 bg-ink px-4 text-[13px] text-white">검색</button>
        {Object.values(sp).some(Boolean) && <Link href="/admin/products" className="flex h-10 items-center px-2 text-[13px] text-warmgrey">초기화</Link>}
      </form>

      {rows.length ? (
        <AdminForm action={bulkProductAction}>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <select name="op" className={inputCls + " w-auto"} defaultValue="">
              <option value="">선택한 상품을…</option>
              <option value="on_sale">판매중으로</option>
              <option value="sold_out">품절로</option>
              <option value="hidden">숨김으로</option>
              <option value="new_on">신상품 표시</option>
              <option value="new_off">신상품 해제</option>
              <option value="best_on">베스트 표시</option>
              <option value="best_off">베스트 해제</option>
              <option value="rec_on">추천 표시</option>
              <option value="rec_off">추천 해제</option>
              <option value="sample_off">샘플 표시 해제 (실제 상품)</option>
              <option value="delete">삭제</option>
            </select>
            <SubmitButton variant="outline" confirm="선택한 상품에 적용할까요?">적용</SubmitButton>
          </div>
          <Table>
            <thead>
              <tr><th className="w-8"></th><th>상품</th><th>브랜드</th><th className="text-right">판매가</th><th className="text-right">재고</th><th>상태</th><th>표시</th></tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const stock = p.product_variants.reduce((s, v) => s + v.stock, 0);
                return (
                  <tr key={p.id}>
                    <td><input type="checkbox" name="ids" value={p.id} className="size-4 accent-ink" aria-label="선택" /></td>
                    <td>
                      <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 hover:underline">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {p.thumbnail_url ? <img src={p.thumbnail_url} alt="" className="size-12 shrink-0 object-cover" /> : <span className="size-12 shrink-0 bg-ivory" />}
                        <span className="min-w-0">
                          <span className="block max-w-[320px] truncate font-medium">{p.name}</span>
                          <span className="block text-[12px] text-warmgrey">{p.code}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="whitespace-nowrap">{p.brands?.name}</td>
                    <td className="text-right whitespace-nowrap tabular-nums">
                      {p.list_price > p.sale_price && <span className="mr-1 text-[12px] text-mute line-through">{formatPrice(p.list_price)}</span>}
                      {formatPrice(p.sale_price)}
                    </td>
                    <td className={"text-right tabular-nums " + (stock === 0 ? "text-sale" : "")}>{stock}</td>
                    <td><Badge tone={SALE_STATUS[p.status].tone}>{SALE_STATUS[p.status].label}</Badge></td>
                    <td className="space-x-1 whitespace-nowrap">
                      {p.is_sample && <Badge tone="gold">샘플</Badge>}
                      {p.is_new && <Badge>NEW</Badge>}
                      {p.is_best && <Badge>BEST</Badge>}
                      {p.is_recommended && <Badge>추천</Badge>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </AdminForm>
      ) : (
        <Empty>조건에 맞는 상품이 없습니다.</Empty>
      )}
      <Pager page={page} totalPages={Math.ceil(total / PAGE_SIZE)} makeHref={href} />
    </>
  );
}
