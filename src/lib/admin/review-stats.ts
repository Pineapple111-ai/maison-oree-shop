import "server-only";
import type { adminDb } from "@/lib/admin/db";

type DB = Awaited<ReturnType<typeof adminDb>>["db"];

/**
 * 상품의 리뷰 수·평균 별점(products.review_count, rating_avg)을 보이는 리뷰 기준으로 다시 계산합니다.
 * 상품 상세의 "상품 리뷰 (N)"과 리뷰순 정렬이 이 값을 씁니다.
 */
export async function syncReviewStats(db: DB, productIds: string[]): Promise<void> {
  const ids = [...new Set(productIds.filter(Boolean))];
  for (let i = 0; i < ids.length; i += 100) {
    const chunk = ids.slice(i, i + 100);
    const stats = new Map(chunk.map((id) => [id, { n: 0, sum: 0 }]));
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db
        .from("reviews")
        .select("product_id, rating")
        .in("product_id", chunk)
        .eq("is_visible", true)
        .order("id")
        .range(from, from + 999);
      if (error) throw new Error(error.message);
      for (const r of (data ?? []) as { product_id: string; rating: number }[]) {
        const s = stats.get(r.product_id)!;
        s.n++;
        s.sum += r.rating;
      }
      if (!data || data.length < 1000) break;
    }
    await Promise.all(
      [...stats].map(async ([id, s]) => {
        const { error } = await db
          .from("products")
          .update({ review_count: s.n, rating_avg: s.n ? Math.round((s.sum / s.n) * 10) / 10 : 0 })
          .eq("id", id);
        if (error) throw new Error(error.message);
      }),
    );
  }
}
