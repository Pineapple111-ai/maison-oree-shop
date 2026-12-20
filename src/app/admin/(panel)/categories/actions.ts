"use server";
import { adminDb } from "@/lib/admin/db";
import { refreshShop } from "@/lib/admin/revalidate";
import { bool, int, slugify, str, type ActionState } from "@/lib/admin/form";
import type { Category } from "@/types/models";

export async function updateCategory(id: string, _: ActionState, f: FormData): Promise<ActionState> {
  const { db } = await adminDb();
  const name = str(f, "name");
  if (!name) return { ok: false, message: "이름을 입력해 주세요." };
  const { error } = await db.from("categories").update({
    name, name_en: str(f, "name_en"), display_order: int(f, "display_order"), is_active: bool(f, "is_active"),
  }).eq("id", id);
  if (error) return { ok: false, message: error.message };
  refreshShop();
  return { ok: true, message: "저장됨" };
}

export async function addCategory(parentId: string | null, _: ActionState, f: FormData): Promise<ActionState> {
  const { db } = await adminDb();
  const name = str(f, "name");
  const name_en = str(f, "name_en");
  const slug = slugify(str(f, "slug") || name_en);
  if (!name || !slug) return { ok: false, message: "이름과 영문명(주소용)을 입력해 주세요." };
  let parent: Category | null = null;
  if (parentId) {
    const { data } = await db.from("categories").select("*").eq("id", parentId).single();
    parent = data as Category;
    if (parent.depth >= 3) return { ok: false, message: "카테고리는 4단계까지만 만들 수 있습니다." };
  }
  const gender = (str(f, "gender") || parent?.gender || null) as Category["gender"];
  const group = (str(f, "group") || parent?.group || null) as Category["group"];
  if (parent && parent.depth >= 0 && !group) return { ok: false, message: "상품군(의류/가방/신발/액세서리)을 선택해 주세요." };
  const { error } = await db.from("categories").insert({
    parent_id: parentId, slug, path: parent ? `${parent.path}/${slug}` : slug, name, name_en,
    depth: parent ? parent.depth + 1 : 0, gender, group, display_order: int(f, "display_order", 99), is_active: true,
  });
  if (error) return { ok: false, message: error.code === "23505" ? "같은 주소의 카테고리가 이미 있습니다." : error.message };
  refreshShop();
  return { ok: true, message: "추가했습니다." };
}

export async function deleteCategory(id: string, _: ActionState): Promise<ActionState> {
  const { db } = await adminDb(["owner", "manager"]);
  const { error } = await db.from("categories").delete().eq("id", id);
  if (error) return { ok: false, message: error.code === "23503" ? "이 카테고리(또는 하위)를 대표 카테고리로 쓰는 상품이 있어 삭제할 수 없습니다. 대신 노출을 끄세요." : error.message };
  refreshShop();
  return { ok: true, message: "삭제했습니다." };
}
