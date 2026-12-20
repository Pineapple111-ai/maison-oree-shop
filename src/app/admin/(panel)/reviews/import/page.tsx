import type { Metadata } from "next";
import Link from "next/link";
import { adminDb } from "@/lib/admin/db";
import { PageHeader } from "@/components/admin/ui";
import { ReviewImportClient } from "./import-client";

export const metadata: Metadata = { title: "엑셀 후기 일괄등록" };

export default async function ReviewImportPage() {
  await adminDb();
  return (
    <>
      <PageHeader
        title="엑셀 후기 일괄등록"
        desc="양식에 후기를 채워 올리면, 등록될 내용을 먼저 확인한 뒤 한 번에 넣습니다."
        actions={<Link href="/admin/reviews" className="text-[13px] text-warmgrey hover:text-ink">← 리뷰 목록</Link>}
      />
      <ReviewImportClient />
    </>
  );
}
