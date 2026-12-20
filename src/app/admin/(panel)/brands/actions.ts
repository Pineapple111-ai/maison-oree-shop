"use server";
import { redirect } from "next/navigation";
import { adminDb } from "@/lib/admin/db";
import { refreshShop } from "@/lib/admin/revalidate";
import { bool, list, slugify, str, strOrNull, type ActionState } from "@/lib/admin/form";

export async function saveBrandOrder(ids: string[]) {
  const { db } = await adminDb();
  const results = await Promise.all(ids.map((id, i) => db.from("brands").update({ display_order: i }).eq("id", id)));
  const err = results.find((r) => r.error)?.error;
  if (err) return { ok: false, message: `저장 실패: ${err.message}` };
  refreshShop();
  return { ok: true, message: "브랜드 노출 순서를 저장했습니다. 쇼핑몰에 바로 반영됩니다." };
}

export async function saveBrand(id: string | null, _: ActionState, f: FormData): Promise<ActionState> {
  const { db } = await adminDb();
  const name = str(f, "name");
  const name_ko = str(f, "name_ko");
  const slug = slugify(str(f, "slug") || name);
  if (!name || !name_ko || !slug) return { ok: false, message: "영문명·한글명을 입력해 주세요." };
  const row = {
    name, name_ko, slug,
    description: strOrNull(f, "description"),
    country: strOrNull(f, "country"),
    cover_image_url: strOrNull(f, "cover_image_url"),
    is_popular: bool(f, "is_popular"),
    is_active: bool(f, "is_active"),
  };
  let brandId = id;
  if (id) {
    const { error } = await db.from("brands").update(row).eq("id", id);
    if (error) return { ok: false, message: error.code === "23505" ? "같은 주소(slug)를 쓰는 브랜드가 있습니다." : error.message };
  } else {
    const { data: last } = await db.from("brands").select("display_order").order("display_order", { ascending: false }).limit(1).maybeSingle();
    const { data, error } = await db.from("brands").insert({ ...row, display_order: (last?.display_order ?? -1) + 1 }).select("id").single();
    if (error) return { ok: false, message: error.code === "23505" ? "같은 주소(slug)를 쓰는 브랜드가 있습니다." : error.message };
    brandId = data.id;
  }
  // 검색 별칭
  await db.from("brand_aliases").delete().eq("brand_id", brandId!);
  const aliases = list(f, "aliases");
  if (aliases.length) await db.from("brand_aliases").insert(aliases.map((alias) => ({ brand_id: brandId, alias })));
  refreshShop();
  if (!id) redirect(`/admin/brands/${brandId}?created=1`);
  return { ok: true, message: "저장했습니다." };
}

export async function deleteBrand(id: string, _: ActionState): Promise<ActionState> {
  const { db } = await adminDb(["owner", "manager"]);
  const { count } = await db.from("products").select("id", { count: "exact", head: true }).eq("brand_id", id);
  if ((count ?? 0) > 0) return { ok: false, message: `이 브랜드에 상품 ${count}개가 있어 삭제할 수 없습니다. 대신 '노출'을 끄세요.` };
  const { error } = await db.from("brands").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  refreshShop();
  redirect("/admin/brands");
}
