"use server";
import { adminDb } from "@/lib/admin/db";
import { refreshShop } from "@/lib/admin/revalidate";
import { bool, str, type ActionState } from "@/lib/admin/form";

export async function saveNotice(id: string | null, _: ActionState, f: FormData): Promise<ActionState> {
  const { db } = await adminDb();
  const title = str(f, "title");
  if (!title) return { ok: false, message: "제목을 입력해 주세요." };
  const row = { title, body: str(f, "body"), is_pinned: bool(f, "is_pinned") };
  const { error } = id ? await db.from("notices").update(row).eq("id", id) : await db.from("notices").insert(row);
  if (error) return { ok: false, message: error.message };
  refreshShop();
  return { ok: true, message: id ? "저장했습니다." : "공지를 등록했습니다. 새로고침하면 목록에 보입니다." };
}

export async function deleteNotice(id: string, _: ActionState): Promise<ActionState> {
  const { db } = await adminDb();
  const { error } = await db.from("notices").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  refreshShop();
  return { ok: true, message: "삭제했습니다." };
}

export async function saveFaq(id: string | null, _: ActionState, f: FormData): Promise<ActionState> {
  const { db } = await adminDb();
  const question = str(f, "question");
  const answer = str(f, "answer");
  if (!question || !answer) return { ok: false, message: "질문과 답변을 입력해 주세요." };
  const row = { category: str(f, "category") || "기타", question, answer, display_order: Number(str(f, "display_order")) || 0 };
  const { error } = id ? await db.from("faqs").update(row).eq("id", id) : await db.from("faqs").insert(row);
  if (error) return { ok: false, message: error.message };
  refreshShop();
  return { ok: true, message: id ? "저장했습니다." : "FAQ를 추가했습니다. 새로고침하면 목록에 보입니다." };
}

export async function deleteFaq(id: string, _: ActionState): Promise<ActionState> {
  const { db } = await adminDb();
  const { error } = await db.from("faqs").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  refreshShop();
  return { ok: true, message: "삭제했습니다." };
}
