"use server";
import { redirect } from "next/navigation";
import { adminDb } from "@/lib/admin/db";
import { refreshShop } from "@/lib/admin/revalidate";
import { bool, kstDateTime, slugify, str, strOrNull, type ActionState } from "@/lib/admin/form";

export async function saveCollectionOrder(ids: string[]) {
  const { db } = await adminDb();
  const rs = await Promise.all(ids.map((id, i) => db.from("collections").update({ display_order: i }).eq("id", id)));
  const err = rs.find((r) => r.error)?.error;
  if (err) return { ok: false, message: err.message };
  refreshShop();
  return { ok: true, message: "순서를 저장했습니다." };
}

export async function saveCollection(id: string | null, _: ActionState, f: FormData): Promise<ActionState> {
  const { db } = await adminDb();
  const title = str(f, "title");
  const slug = slugify(str(f, "slug") || str(f, "title_en"));
  if (!title || !slug) return { ok: false, message: "제목과 영문 제목(주소용)을 입력해 주세요." };
  const row = {
    title, slug,
    title_en: str(f, "title_en"),
    subtitle: strOrNull(f, "subtitle"),
    description: strOrNull(f, "description"),
    cover_image_url: strOrNull(f, "cover_image_url"),
    starts_at: kstDateTime(f, "starts_at"),
    ends_at: kstDateTime(f, "ends_at"),
    is_active: bool(f, "is_active"),
  };
  let colId = id;
  let rule = "manual";
  if (id) {
    const { data: cur } = await db.from("collections").select("rule, kind").eq("id", id).single();
    rule = cur?.rule ?? "manual";
    const { error } = await db.from("collections").update(cur?.kind === "system" ? { ...row, slug: undefined } : row).eq("id", id);
    if (error) return { ok: false, message: error.code === "23505" ? "같은 주소의 기획전이 있습니다." : error.message };
  } else {
    const { data: last } = await db.from("collections").select("display_order").order("display_order", { ascending: false }).limit(1).maybeSingle();
    const { data, error } = await db.from("collections").insert({ ...row, kind: "exhibition", rule: "manual", display_order: (last?.display_order ?? 0) + 1 }).select("id").single();
    if (error) return { ok: false, message: error.code === "23505" ? "같은 주소의 기획전이 있습니다." : error.message };
    colId = data.id;
  }

  // 수동 기획전: 상품코드 목록으로 상품 구성
  let missing: string[] = [];
  if (rule === "manual") {
    const codes = [...new Set(str(f, "codes").split(/[\s,]+/).map((c) => c.trim()).filter(Boolean))];
    const { data: prods } = codes.length ? await db.from("products").select("id, code").in("code", codes) : { data: [] };
    const idByCode = new Map((prods ?? []).map((p) => [p.code as string, p.id as string]));
    missing = codes.filter((c) => !idByCode.has(c));
    await db.from("collection_products").delete().eq("collection_id", colId!);
    const rows = codes.filter((c) => idByCode.has(c)).map((c, i) => ({ collection_id: colId, product_id: idByCode.get(c), display_order: i }));
    if (rows.length) {
      const { error } = await db.from("collection_products").insert(rows);
      if (error) return { ok: false, message: error.message };
    }
  }
  refreshShop();
  if (!id) redirect(`/admin/collections/${colId}`);
  return { ok: true, message: missing.length ? `저장했습니다. 찾을 수 없는 상품코드: ${missing.join(", ")}` : "저장했습니다." };
}

export async function deleteCollection(id: string, _: ActionState): Promise<ActionState> {
  const { db } = await adminDb();
  const { data } = await db.from("collections").select("kind").eq("id", id).single();
  if (data?.kind === "system") return { ok: false, message: "기본 컬렉션(신상품·베스트 등)은 삭제할 수 없습니다. 노출을 끄세요." };
  const { error } = await db.from("collections").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  refreshShop();
  redirect("/admin/collections");
}
