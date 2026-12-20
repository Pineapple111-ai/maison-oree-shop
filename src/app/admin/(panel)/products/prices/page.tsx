import type { Metadata } from "next";
import Link from "next/link";
import { adminDb } from "@/lib/admin/db";
import { PageHeader } from "@/components/admin/ui";
import { PriceClient } from "./price-client";

export const metadata: Metadata = { title: "엑셀 가격 일괄수정" };

export default async function PricesPage() {
  await adminDb();
  return (
    <>
      <PageHeader
        title="엑셀 가격 일괄수정"
        desc="지금 가격을 엑셀로 내려받아 고친 뒤 다시 올리면, 바뀌는 내용을 확인하고 한 번에 반영합니다."
        actions={<Link href="/admin/products" className="text-[13px] text-warmgrey hover:text-ink">← 상품 목록</Link>}
      />
      <PriceClient />
    </>
  );
}
