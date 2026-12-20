"use server";
import { adminDb } from "@/lib/admin/db";
import { refreshShop } from "@/lib/admin/revalidate";
import { storagePublicUrl } from "@/lib/supabase/env";

type DB = Awaited<ReturnType<typeof adminDb>>["db"];

/** 사진을 붙일 수 있는 상품 (파일 이름과 비교하는 데 씁니다) */
export interface PhotoTarget { code: string; brand: string; brandKo: string; name: string; hasPhoto: boolean }
/** 상품 하나에 올린 사진 주소들 (순서대로: 1번 = 대표, 2번 = 마우스 올렸을 때) */
export interface PhotoApplyItem { code: string; urls: string[] }
export interface PhotoApplyResult { updated: string[]; failed: { code: string; message: string }[] }

/** 사진이 아직 없을 때 넣어 둔 임시 이미지 */
const PLACEHOLDER_PREFIX = "/images/";
const MAX_PHOTOS = 20;

type ProductRow = { id: string; code: string; name: string; thumbnail_url: string | null; brands: { name: string; name_ko: string | null } | null };

async function loadAll(db: DB): Promise<ProductRow[]> {
  const out: ProductRow[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db
      .from("products")
      .select("id, code, name, thumbnail_url, brands(name, name_ko)")
      .order("code")
      .range(from, from + 999);
    if (error) throw new Error(error.message);
    out.push(...((data ?? []) as unknown as ProductRow[]));
    if (!data || data.length < 1000) return out;
  }
}

export async function loadPhotoTargetsAction(): Promise<PhotoTarget[]> {
  const { db } = await adminDb();
  const rows = await loadAll(db);
  return rows.map((p) => ({
    code: p.code,
    brand: p.brands?.name ?? "",
    brandKo: p.brands?.name_ko ?? "",
    name: p.name,
    hasPhoto: !!p.thumbnail_url && !p.thumbnail_url.startsWith(PLACEHOLDER_PREFIX),
  }));
}

/**
 * 이미 Storage에 올린 사진을 상품에 연결합니다.
 * 상품의 기존 사진(상세 이미지 제외)은 새 사진으로 바뀝니다.
 */
export async function applyPhotosAction(items: PhotoApplyItem[]): Promise<PhotoApplyResult> {
  const { db } = await adminDb();
  const prefix = storagePublicUrl("products/");
  const result: PhotoApplyResult = { updated: [], failed: [] };
  if (!items.length) return result;

  const codes = [...new Set(items.map((i) => String(i.code ?? "").trim()))];
  const { data, error } = await db.from("products").select("id, code, name").in("code", codes);
  if (error) throw new Error(error.message);
  const byCode = new Map((data ?? []).map((p) => [p.code as string, p as { id: string; code: string; name: string }]));

  for (const item of items) {
    const code = String(item.code ?? "").trim();
    const fail = (message: string) => result.failed.push({ code, message });
    const p = byCode.get(code);
    if (!p) { fail("쇼핑몰에 없는 상품코드입니다."); continue; }
    const urls = (item.urls ?? []).filter((u) => typeof u === "string" && u.startsWith(prefix)).slice(0, MAX_PHOTOS);
    if (!urls.length || urls.length !== (item.urls ?? []).length) { fail("사진 주소가 올바르지 않습니다."); continue; }

    const del = await db.from("product_images").delete().eq("product_id", p.id).eq("kind", "gallery");
    if (del.error) { fail(del.error.message); continue; }
    const ins = await db.from("product_images").insert(urls.map((url, i) => ({ product_id: p.id, url, alt: `${p.name} ${i + 1}`, kind: "gallery", display_order: i })));
    if (ins.error) { fail(ins.error.message); continue; }
    const upd = await db.from("products").update({ thumbnail_url: urls[0], hover_image_url: urls[1] ?? null }).eq("id", p.id).select("id");
    if (upd.error || !upd.data?.length) { fail(upd.error?.message ?? "저장 권한이 없거나 상품을 찾을 수 없습니다."); continue; }
    result.updated.push(code);
  }

  if (result.updated.length) refreshShop();
  return result;
}
