"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCustomer } from "@/lib/auth/customer";
import { createAdminClient } from "@/lib/supabase/admin";
import { syncReviewStats } from "@/lib/admin/review-stats";
import { refreshShop } from "@/lib/admin/revalidate";
import { findDeliveredItem, getMyReview } from "@/lib/reviews/my";
import { maskName } from "@/lib/mask";

export type ReviewResult = { ok: boolean; message: string };
const MIN_BODY = 10;
const MAX_BODY = 2000;

/** 후기 쓰기·고치기 (배송 완료된 상품, 상품당 1개) */
export async function saveReviewAction(_: ReviewResult | null, f: FormData): Promise<ReviewResult> {
  const user = await getCustomer();
  if (!user) return { ok: false, message: "로그인이 필요합니다. 다시 로그인해 주세요." };
  const productId = String(f.get("product_id") ?? "");
  const rating = Number(f.get("rating"));
  const body = String(f.get("body") ?? "").replace(/\r\n?/g, "\n").trim();
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { ok: false, message: "별점을 골라 주세요." };
  if (body.length < MIN_BODY) return { ok: false, message: `후기를 ${MIN_BODY}자 이상 적어 주세요.` };
  if (body.length > MAX_BODY) return { ok: false, message: `후기는 ${MAX_BODY.toLocaleString()}자까지 적을 수 있습니다.` };

  const item = await findDeliveredItem(user.id, productId);
  if (!item) return { ok: false, message: "배송 완료된 주문의 상품만 후기를 쓸 수 있습니다." };

  const db = createAdminClient();
  const existing = await getMyReview(user.id, productId);
  const author = maskName(user.name || user.email.split("@")[0] || "회원");
  const { error } = existing
    ? await db.from("reviews").update({ rating, body, author_masked: author }).eq("id", existing.id).eq("user_id", user.id)
    : await db.from("reviews").insert({ product_id: productId, user_id: user.id, author_masked: author, rating, body, option_label: item.option_label ?? "" });
  if (error) return { ok: false, message: "저장 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." };

  await syncReviewStats(db, [productId]);
  refreshShop();
  redirect(`/mypage/reviews?tab=written&saved=${existing ? "edit" : "new"}`);
}

/** 내 후기 지우기 */
export async function deleteMyReviewAction(id: string) {
  const user = await getCustomer();
  if (!user) return;
  const db = createAdminClient();
  const { data } = await db.from("reviews").delete().eq("id", id).eq("user_id", user.id).select("product_id");
  if (data?.[0]) {
    await syncReviewStats(db, [data[0].product_id as string]);
    refreshShop();
  }
  revalidatePath("/mypage/reviews");
}
