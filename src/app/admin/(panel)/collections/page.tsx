import type { Metadata } from "next";
import { adminDb } from "@/lib/admin/db";
import type { Collection } from "@/types/models";
import { Card, LinkButton, PageHeader } from "@/components/admin/ui";
import { SortableList } from "@/components/admin/sortable-list";
import { saveCollectionOrder } from "./actions";

export const metadata: Metadata = { title: "기획전" };

const RULE_KO: Record<Collection["rule"], string> = { manual: "직접 선택", new: "신상품 표시 상품 자동", best: "베스트 표시 상품 자동", recommended: "추천 표시 상품 자동", sale: "할인 상품 자동", unisex: "남녀공용 상품 자동" };

export default async function CollectionsPage() {
  const { db } = await adminDb();
  const [{ data }, { data: cps }] = await Promise.all([db.from("collections").select("*").order("display_order"), db.from("collection_products").select("collection_id")]);
  const cols = (data ?? []) as Collection[];
  const cnt = new Map<string, number>();
  for (const r of cps ?? []) cnt.set(r.collection_id, (cnt.get(r.collection_id) ?? 0) + 1);
  const toItem = (c: Collection) => ({
    id: c.id, title: c.title, href: `/admin/collections/${c.id}`, muted: !c.is_active,
    sub: `/collections/${c.slug} · ${RULE_KO[c.rule]}${c.rule === "manual" ? ` (${cnt.get(c.id) ?? 0}개)` : ""}`,
    tags: c.is_active ? [] : ["숨김"],
  });
  return (
    <>
      <PageHeader title="기획전" desc="순서는 메뉴와 메인 '기획전' 카드에 보이는 순서입니다." actions={<LinkButton href="/admin/collections/new">+ 기획전 만들기</LinkButton>} />
      <Card title="기획전" className="mb-6"><SortableList onSave={saveCollectionOrder} items={cols.filter((c) => c.kind !== "system").map(toItem)} /></Card>
      <Card title="기본 컬렉션" desc="상품의 신상품/베스트/추천 표시와 가격에 따라 자동으로 채워집니다."><SortableList onSave={saveCollectionOrder} items={cols.filter((c) => c.kind === "system").map(toItem)} /></Card>
    </>
  );
}
