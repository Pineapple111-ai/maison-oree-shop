import type { Metadata } from "next";
import Link from "next/link";
import { adminDb } from "@/lib/admin/db";
import { formatDate } from "@/lib/format";
import type { Review } from "@/types/models";
import { Badge, Empty, LinkButton, PageHeader, Pager } from "@/components/admin/ui";
import { AdminForm, SubmitButton } from "@/components/admin/admin-form";
import { deleteReview, setReviewVisible } from "./actions";

export const metadata: Metadata = { title: "리뷰" };
const PAGE_SIZE = 30;

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<{ page?: string; hidden?: string }> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const { db } = await adminDb();
  let q = db.from("reviews").select("*, products(id, name)", { count: "exact" }).order("created_at", { ascending: false }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (sp.hidden === "1") q = q.eq("is_visible", false);
  const { data, count } = await q;
  const reviews = (data ?? []) as (Review & { is_visible: boolean; products: { id: string; name: string } | null })[];
  return (
    <>
      <PageHeader title="리뷰" desc={`총 ${(count ?? 0).toLocaleString()}개 · 숨긴 리뷰는 쇼핑몰에 보이지 않습니다.`}
        actions={<><Link href={sp.hidden === "1" ? "/admin/reviews" : "/admin/reviews?hidden=1"} className="flex h-10 items-center text-[13px] text-warmgrey hover:text-ink">{sp.hidden === "1" ? "전체 보기" : "숨긴 리뷰만"}</Link><LinkButton href="/admin/reviews/import" variant="outline">엑셀 일괄등록</LinkButton></>} />
      {reviews.length ? (
        <ul className="divide-y divide-line border border-line bg-white">
          {reviews.map((r) => (
            <li key={r.id} className="flex flex-col gap-2 p-4 md:flex-row md:items-start">
              <div className="min-w-0 flex-1 text-[13px]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-champagne">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
                  <span className="text-warmgrey">{r.author_masked} · {formatDate(r.created_at)}</span>
                  {r.user_id && <Badge tone="default">회원 작성</Badge>}
                  {!r.is_visible && <Badge tone="grey">숨김</Badge>}
                </div>
                {r.products && <Link href={`/admin/products/${r.products.id}`} className="mt-1 block text-warmgrey hover:underline">{r.products.name}</Link>}
                <p className="mt-1 leading-relaxed">{r.body}</p>
              </div>
              <div className="flex gap-2">
                <AdminForm action={setReviewVisible.bind(null, r.id, !r.is_visible)}><SubmitButton variant="outline" className="h-9 px-3">{r.is_visible ? "숨기기" : "보이기"}</SubmitButton></AdminForm>
                <AdminForm action={deleteReview.bind(null, r.id)}><SubmitButton variant="danger" className="h-9 px-3" confirm="리뷰를 삭제할까요?">삭제</SubmitButton></AdminForm>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>리뷰가 없습니다.</Empty>
      )}
      <Pager page={page} totalPages={Math.ceil((count ?? 0) / PAGE_SIZE)} makeHref={(p) => `/admin/reviews?page=${p}${sp.hidden ? "&hidden=1" : ""}`} />
    </>
  );
}
