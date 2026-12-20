import type { Metadata } from "next";
import Link from "next/link";
import { adminDb } from "@/lib/admin/db";
import type { Category } from "@/types/models";
import { PageHeader } from "@/components/admin/ui";
import { ImportClient } from "./import-client";

export const metadata: Metadata = { title: "CSV 일괄 등록" };

export default async function ImportPage() {
  const { db } = await adminDb();
  const { data } = await db.from("categories").select("*").order("path");
  const cats = (data ?? []) as Category[];
  const byId = new Map(cats.map((c) => [c.id, c]));
  const label = (c: Category) => {
    const n: string[] = [];
    let cur: Category | undefined = c;
    while (cur) { n.unshift(cur.name); cur = cur.parent_id ? byId.get(cur.parent_id) : undefined; }
    return n.join(">");
  };
  const leaves = cats.filter((c) => !cats.some((x) => x.parent_id === c.id)).map((c) => ({ path: c.path, label: label(c) }));
  return (
    <>
      <PageHeader title="CSV 일괄 등록" desc="엑셀로 여러 상품을 한 번에 등록하거나 가격·재고를 수정합니다." actions={<Link href="/admin/products" className="text-[13px] text-warmgrey hover:text-ink">← 상품 목록</Link>} />
      <ImportClient categories={leaves} />
    </>
  );
}
