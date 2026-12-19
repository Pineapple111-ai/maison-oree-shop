"use server";
import { adminDb } from "@/lib/admin/db";
import { refreshShop } from "@/lib/admin/revalidate";
import { bool, int, str, strOrNull, type ActionState } from "@/lib/admin/form";
import type { HomepageSection } from "@/types/models";

export async function saveSectionOrder(ids: string[]) {
  const { db } = await adminDb();
  const rs = await Promise.all(ids.map((id, i) => db.from("homepage_sections").update({ display_order: i }).eq("id", id)));
  const err = rs.find((r) => r.error)?.error;
  if (err) return { ok: false, message: err.message };
  refreshShop();
  return { ok: true, message: "메인 화면 순서를 저장했습니다." };
}

function sourceFrom(f: FormData): HomepageSection["source"] {
  const kind = str(f, "source_kind");
  if (kind === "collection") return { kind: "collection", slug: str(f, "source_slug") };
  if (kind === "query") {
    const s: HomepageSection["source"] = { kind: "query", sort: (str(f, "source_sort") || "popular") as never };
    if (str(f, "source_group")) Object.assign(s, { group: str(f, "source_group") });
    if (str(f, "source_gender")) Object.assign(s, { gender: str(f, "source_gender") });
    return s;
  }
  return null;
}

export async function saveSection(id: string | null, _: ActionState, f: FormData): Promise<ActionState> {
  const { db } = await adminDb();
  const type = str(f, "type");
  const isProduct = type === "product_grid" || type === "product_carousel";
  const row = {
    title: strOrNull(f, "title"),
    title_en: strOrNull(f, "title_en"),
    subtitle: strOrNull(f, "subtitle"),
    limit: Math.min(100, Math.max(1, int(f, "limit", 10))),
    view_all_url: strOrNull(f, "view_all_url"),
    is_active: bool(f, "is_active"),
    ...(isProduct ? { source: sourceFrom(f) } : {}),
  };
  if (id) {
    const { error } = await db.from("homepage_sections").update(row).eq("id", id);
    if (error) return { ok: false, message: error.message };
  } else {
    if (!isProduct) return { ok: false, message: "상품 섹션만 추가할 수 있습니다." };
    const { data: last } = await db.from("homepage_sections").select("display_order").order("display_order", { ascending: false }).limit(1).maybeSingle();
    const { error } = await db.from("homepage_sections").insert({ ...row, type, display_order: (last?.display_order ?? 0) + 1 });
    if (error) return { ok: false, message: error.message };
  }
  refreshShop();
  return { ok: true, message: "저장했습니다." };
}

export async function deleteSection(id: string, _: ActionState): Promise<ActionState> {
  const { db } = await adminDb();
  const { error } = await db.from("homepage_sections").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  refreshShop();
  return { ok: true, message: "삭제했습니다. 새로고침하면 목록에서 사라집니다." };
}
