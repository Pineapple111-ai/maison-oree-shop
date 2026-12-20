"use server";
import { redirect } from "next/navigation";
import { adminDb } from "@/lib/admin/db";
import { refreshShop } from "@/lib/admin/revalidate";
import { bool, kstDateTime, str, strOrNull, type ActionState } from "@/lib/admin/form";

export async function saveBannerOrder(ids: string[]) {
  const { db } = await adminDb();
  const rs = await Promise.all(ids.map((id, i) => db.from("banners").update({ display_order: i }).eq("id", id)));
  const err = rs.find((r) => r.error)?.error;
  if (err) return { ok: false, message: err.message };
  refreshShop();
  return { ok: true, message: "순서를 저장했습니다." };
}

export async function saveBanner(id: string | null, _: ActionState, f: FormData): Promise<ActionState> {
  const { db } = await adminDb();
  const title = str(f, "title");
  if (!title) return { ok: false, message: "제목(문구)을 입력해 주세요." };
  const row = {
    placement: str(f, "placement") || "hero",
    eyebrow: strOrNull(f, "eyebrow"),
    title,
    subtitle: strOrNull(f, "subtitle"),
    note: strOrNull(f, "note"),
    cta_label: strOrNull(f, "cta_label"),
    link_url: strOrNull(f, "link_url"),
    image_url: strOrNull(f, "image_url"),
    mobile_image_url: strOrNull(f, "mobile_image_url"),
    bg_color: strOrNull(f, "bg_color"),
    theme: str(f, "theme") === "dark" ? "dark" : "light",
    starts_at: kstDateTime(f, "starts_at"),
    ends_at: kstDateTime(f, "ends_at"),
    is_active: bool(f, "is_active"),
  };
  if (id) {
    const { error } = await db.from("banners").update(row).eq("id", id);
    if (error) return { ok: false, message: error.message };
  } else {
    const { data: last } = await db.from("banners").select("display_order").eq("placement", row.placement).order("display_order", { ascending: false }).limit(1).maybeSingle();
    const { error } = await db.from("banners").insert({ ...row, display_order: (last?.display_order ?? -1) + 1 });
    if (error) return { ok: false, message: error.message };
  }
  refreshShop();
  if (!id) redirect("/admin/banners");
  return { ok: true, message: "저장했습니다." };
}

export async function deleteBanner(id: string, _: ActionState): Promise<ActionState> {
  const { db } = await adminDb();
  const { error } = await db.from("banners").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };
  refreshShop();
  redirect("/admin/banners");
}
