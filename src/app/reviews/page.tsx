import type { Metadata } from "next";
import { catalog, content } from "@/lib/data";
import { ReviewBoard } from "@/components/home/review-board";
import { Breadcrumbs } from "@/components/common/breadcrumbs";

export const metadata: Metadata = { title: "리뷰 게시판", alternates: { canonical: "/reviews" } };
export const revalidate = 300;

/** 리뷰 게시판 — 최근 구매 후기 모음 */
export default async function ReviewsPage() {
  const reviews = await content.getRecentReviews(60);
  const products = await catalog.getProductSummariesByIds(reviews.map((r) => r.product_id));
  const byId = new Map(products.map((p) => [p.id, p]));
  const rows = reviews.flatMap((r) => {
    const product = byId.get(r.product_id);
    return product ? [{ review: r, product }] : [];
  });
  return (
    <div className="container-x py-6 md:py-10">
      <Breadcrumbs items={[{ label: "고객센터", href: "/cs" }, { label: "리뷰 게시판" }]} />
      <h1 className="mt-4 mb-6 text-xl font-semibold md:mb-8 md:text-2xl">리뷰 게시판</h1>
      {rows.length ? <ReviewBoard rows={rows} /> : <p className="py-20 text-center text-sm text-warmgrey">아직 등록된 리뷰가 없습니다.</p>}
    </div>
  );
}
