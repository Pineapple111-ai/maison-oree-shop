import type { Metadata } from "next";
import { adminDb } from "@/lib/admin/db";
import type { Brand } from "@/types/models";
import { LinkButton, PageHeader, Empty } from "@/components/admin/ui";
import { SortableList } from "@/components/admin/sortable-list";
import { saveBrandOrder } from "./actions";

export const metadata: Metadata = { title: "브랜드" };

export default async function BrandsPage() {
  const { db } = await adminDb();
  const [{ data }, { data: counts }] = await Promise.all([
    db.from("brands").select("*").order("display_order"),
    db.from("products").select("brand_id"),
  ]);
  const brands = (data ?? []) as Brand[];
  const countBy = new Map<string, number>();
  for (const r of counts ?? []) countBy.set(r.brand_id, (countBy.get(r.brand_id) ?? 0) + 1);

  return (
    <>
      <PageHeader
        title="브랜드"
        desc="위에서부터 순서대로 메인 화면 '입점 브랜드'와 브랜드 페이지 인기 브랜드에 노출됩니다."
        actions={<LinkButton href="/admin/brands/new">+ 브랜드 추가</LinkButton>}
      />
      {brands.length ? (
        <SortableList
          onSave={saveBrandOrder}
          items={brands.map((b) => ({
            id: b.id,
            title: `${b.name} · ${b.name_ko}`,
            sub: `상품 ${countBy.get(b.id) ?? 0}개${b.country ? ` · ${b.country}` : ""}`,
            href: `/admin/brands/${b.id}`,
            muted: !b.is_active,
            tags: [...(b.is_popular ? ["인기"] : []), ...(!b.is_active ? ["숨김"] : [])],
          }))}
        />
      ) : (
        <Empty>등록된 브랜드가 없습니다.</Empty>
      )}
    </>
  );
}
