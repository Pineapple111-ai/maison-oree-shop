"use server";
import { adminDb } from "@/lib/admin/db";
import { refreshShop } from "@/lib/admin/revalidate";
import { str, type ActionState } from "@/lib/admin/form";

export async function answerInquiry(id: string, _: ActionState, f: FormData): Promise<ActionState> {
  const { db } = await adminDb();
  const answer = str(f, "answer");
  const { error } = await db.from("inquiries").update({ answer: answer || null, answered_at: answer ? new Date().toISOString() : null }).eq("id", id);
  if (error) return { ok: false, message: error.message };
  refreshShop();
  return { ok: true, message: answer ? "답변을 등록했습니다." : "답변을 지웠습니다." };
}

export async function deleteInquiry(id: string, _: ActionState): Promise<ActionState> {
  const { db } = await adminDb(["owner", "manager"]);
  const { error } = await db.from("inquiries").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  refreshShop();
  return { ok: true, message: "삭제했습니다." };
}
