"use server";
import { redirect } from "next/navigation";
import { adminDb } from "@/lib/admin/db";
import { refreshShop } from "@/lib/admin/revalidate";
import { bool, int, list, str, type ActionState } from "@/lib/admin/form";
import { saveProduct, type VariantInput } from "@/lib/admin/products";
import type { Category, Gender, SaleStatus } from "@/types/models";

export async function saveProductAction(id: string | null, _: ActionState, f: FormData): Promise<ActionState> {
  const { db } = await adminDb();
  const brand_id = str(f, "brand_id");
  const [{ data: cats }, { data: brand }] = await Promise.all([
    db.from("categories").select("*"),
    db.from("brands").select("slug").eq("id", brand_id).maybeSingle(),
  ]);
  if (!brand) return { ok: false, message: "브랜드를 선택해 주세요." };
  let images: string[] = [], detail: string[] = [], variants: VariantInput;
  try {
    images = JSON.parse(str(f, "images") || "[]");
    detail = JSON.parse(str(f, "detail_images") || "[]");
    variants = JSON.parse(str(f, "variants"));
  } catch {
    return { ok: false, message: "입력값을 읽지 못했습니다. 새로고침 후 다시 시도해 주세요." };
  }
  const r = await saveProduct(db, {
    id,
    brand_id,
    code: str(f, "code"),
    name: str(f, "name"),
    name_en: str(f, "name_en"),
    gender: (str(f, "gender") || "unisex") as Gender,
    primary_category_id: str(f, "primary_category_id"),
    extra_category_ids: f.getAll("extra_category_ids").map(String),
    list_price: int(f, "list_price"),
    sale_price: int(f, "sale_price"),
    status: (str(f, "status") || "on_sale") as SaleStatus,
    is_new: bool(f, "is_new"),
    is_best: bool(f, "is_best"),
    is_recommended: bool(f, "is_recommended"),
    is_sample: bool(f, "is_sample"),
    description: str(f, "description"),
    materials: list(f, "materials"),
    care: str(f, "care") || null,
    tags: list(f, "tags"),
    images,
    detail_images: detail,
    variants,
  }, (cats ?? []) as Category[], brand.slug);
  if (!r.ok) return { ok: false, message: r.error };
  refreshShop();
  if (r.created) redirect(`/admin/products/${r.id}?created=1`);
  return { ok: true, message: "저장했습니다. 쇼핑몰에 바로 반영됩니다." };
}

export async function deleteProductAction(id: string, _: ActionState): Promise<ActionState> {
  const { db } = await adminDb(["owner", "manager"]);
  const { error } = await db.from("products").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  refreshShop();
  redirect("/admin/products");
}

/** 목록에서 여러 상품 한 번에 변경 */
export async function bulkProductAction(_: ActionState, f: FormData): Promise<ActionState> {
  const { db } = await adminDb();
  const ids = f.getAll("ids").map(String);
  const op = str(f, "op");
  if (!ids.length) return { ok: false, message: "상품을 선택해 주세요." };
  const patches: Record<string, Record<string, unknown>> = {
    on_sale: { status: "on_sale" }, sold_out: { status: "sold_out" }, hidden: { status: "hidden" },
    new_on: { is_new: true }, new_off: { is_new: false }, best_on: { is_best: true }, best_off: { is_best: false },
    rec_on: { is_recommended: true }, rec_off: { is_recommended: false }, sample_off: { is_sample: false },
  };
  if (op === "delete") {
    await adminDb(["owner", "manager"]); // 삭제는 대표·매니저만
    const { error } = await db.from("products").delete().in("id", ids);
    if (error) return { ok: false, message: error.message };
  } else {
    const patch = patches[op];
    if (!patch) return { ok: false, message: "변경할 내용을 선택해 주세요." };
    const { error } = await db.from("products").update(patch).in("id", ids);
    if (error) return { ok: false, message: error.message };
  }
  refreshShop();
  return { ok: true, message: `${ids.length}개 상품을 변경했습니다.` };
}
