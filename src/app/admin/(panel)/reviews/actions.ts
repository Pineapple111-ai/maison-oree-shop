"use server";
import { adminDb } from "@/lib/admin/db";
import { refreshShop } from "@/lib/admin/revalidate";
import type { ActionState } from "@/lib/admin/form";

export async function setReviewVisible(id: string, visible: boolean, _: ActionState): Promise<ActionState> {
  const { db } = await adminDb();
  const { error } = await db.from("reviews").update({ is_visible: visible }).eq("id", id);
  if (error) return { ok: false, message: error.message };
  refreshShop();
  return { ok: true, message: visible ? "다시 보이게 했습니다." : "숨겼습니다." };
}

export async function deleteReview(id: string, _: ActionState): Promise<ActionState> {
  const { db } = await adminDb(["owner", "manager"]);
  const { error } = await db.from("reviews").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  refreshShop();
  return { ok: true, message: "삭제했습니다." };
}
