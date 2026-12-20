import "server-only";
import { createAdminClient, isSupabaseDataReady } from "@/lib/supabase/admin";

/** 후기를 쓸 수 있는 주문 상태: 배송 완료 */
export const REVIEWABLE_STATUS = "delivered";

export interface ReviewableItem { productId: string; slug: string | null; brand: string; name: string; option: string; thumbnail: string; orderedAt: string }
export interface MyReview { id: string; productId: string; slug: string | null; brand: string; name: string; thumbnail: string; rating: number; body: string; option: string; visible: boolean; createdAt: string }

type ItemRow = { product_id: string; brand_name: string; product_name: string; option_label: string; thumbnail_url: string; orders: { created_at: string } };

/** 회원이 배송 완료로 받은 상품 (상품별 최근 주문 1건) */
async function deliveredItems(userId: string): Promise<ItemRow[]> {
  const { data } = await createAdminClient()
    .from("order_items")
    .select("product_id, brand_name, product_name, option_label, thumbnail_url, orders!inner(user_id, status, created_at)")
    .eq("orders.user_id", userId)
    .eq("orders.status", REVIEWABLE_STATUS)
    .limit(500);
  const rows = ((data ?? []) as unknown as ItemRow[]).sort((a, b) => b.orders.created_at.localeCompare(a.orders.created_at));
  const seen = new Set<string>();
  return rows.filter((r) => !seen.has(r.product_id) && seen.add(r.product_id));
}

async function slugs(ids: string[]): Promise<Map<string, { slug: string; thumb: string }>> {
  if (!ids.length) return new Map();
  const { data } = await createAdminClient().from("products").select("id, slug, thumbnail_url").in("id", ids);
  return new Map((data ?? []).map((p) => [p.id as string, { slug: p.slug as string, thumb: (p.thumbnail_url as string) ?? "" }]));
}

/** 회원이 이 상품을 배송 완료로 받았으면 그 주문 상품 정보(옵션 등)를 돌려줍니다 */
export async function findDeliveredItem(userId: string, productId: string): Promise<ItemRow | null> {
  if (!isSupabaseDataReady) return null;
  const { data } = await createAdminClient()
    .from("order_items")
    .select("product_id, brand_name, product_name, option_label, thumbnail_url, orders!inner(user_id, status, created_at)")
    .eq("product_id", productId)
    .eq("orders.user_id", userId)
    .eq("orders.status", REVIEWABLE_STATUS)
    .limit(1);
  return ((data ?? []) as unknown as ItemRow[])[0] ?? null;
}

export async function getMyReview(userId: string, productId: string) {
  if (!isSupabaseDataReady) return null;
  const { data } = await createAdminClient().from("reviews").select("id, rating, body, is_visible").eq("user_id", userId).eq("product_id", productId).maybeSingle();
  return data as { id: string; rating: number; body: string; is_visible: boolean } | null;
}

/** 마이페이지 리뷰 관리: 작성 가능한 상품 + 작성한 후기 */
export async function getMyReviewPage(userId: string): Promise<{ writable: ReviewableItem[]; written: MyReview[] }> {
  if (!isSupabaseDataReady) return { writable: [], written: [] };
  const [items, { data: reviews }] = await Promise.all([
    deliveredItems(userId),
    createAdminClient().from("reviews").select("id, product_id, rating, body, option_label, is_visible, created_at, products(slug, name, thumbnail_url, brands(name))").eq("user_id", userId).order("created_at", { ascending: false }),
  ]);
  type RevRow = { id: string; product_id: string; rating: number; body: string; option_label: string; is_visible: boolean; created_at: string; products: { slug: string; name: string; thumbnail_url: string; brands: { name: string } | null } | null };
  const revs = (reviews ?? []) as unknown as RevRow[];
  const done = new Set(revs.map((r) => r.product_id));
  const todo = items.filter((i) => !done.has(i.product_id));
  const info = await slugs(todo.map((i) => i.product_id));
  return {
    writable: todo.map((i) => ({
      productId: i.product_id,
      slug: info.get(i.product_id)?.slug ?? null,
      brand: i.brand_name,
      name: i.product_name,
      option: i.option_label,
      thumbnail: info.get(i.product_id)?.thumb || i.thumbnail_url,
      orderedAt: i.orders.created_at,
    })),
    written: revs.map((r) => ({
      id: r.id,
      productId: r.product_id,
      slug: r.products?.slug ?? null,
      brand: r.products?.brands?.name ?? "",
      name: r.products?.name ?? "판매 종료된 상품",
      thumbnail: r.products?.thumbnail_url ?? "",
      rating: r.rating,
      body: r.body,
      option: r.option_label,
      visible: r.is_visible,
      createdAt: r.created_at,
    })),
  };
}
