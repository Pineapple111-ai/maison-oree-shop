import type { Metadata } from "next";
import Link from "next/link";
import { adminDb } from "@/lib/admin/db";
import { PageHeader } from "@/components/admin/ui";
import { PhotoClient } from "./photo-client";

export const metadata: Metadata = { title: "사진 일괄등록" };

export default async function PhotosPage() {
  await adminDb();
  return (
    <>
      <PageHeader
        title="사진 일괄등록"
        desc="사진 폴더를 고르면 파일 이름의 번호로 상품을 찾아, 확인 후 한 번에 올립니다."
        actions={<Link href="/admin/products" className="text-[13px] text-warmgrey hover:text-ink">← 상품 목록</Link>}
      />
      <PhotoClient />
    </>
  );
}
