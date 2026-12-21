"use server";
import { adminDb } from "@/lib/admin/db";
import { refreshShop } from "@/lib/admin/revalidate";
import { int, str, type ActionState } from "@/lib/admin/form";
import type { SiteSettings } from "@/types/models";

/** "라벨 | 주소" 줄 목록 → 배열 */
const pairs = (text: string) =>
  text.split("\n").map((l) => l.split("|").map((s) => s.trim())).filter(([a, b]) => a && b).map(([label, url]) => ({ label, url }));

export async function saveSettings(_: ActionState, f: FormData): Promise<ActionState> {
  const { db } = await adminDb(["owner", "manager"]);
  const site: SiteSettings = {
    site_name: str(f, "site_name"),
    site_name_ko: str(f, "site_name_ko"),
    tagline: str(f, "tagline"),
    logo_url: str(f, "logo_url"),
    cs: { phone: str(f, "cs_phone"), email: str(f, "cs_email"), hours: str(f, "cs_hours"), lunch: str(f, "cs_lunch"), closed: str(f, "cs_closed"), channels: pairs(str(f, "cs_channels")) },
    shipping: { base_fee: int(f, "base_fee"), free_threshold: int(f, "free_threshold"), remote_area_fee: int(f, "remote_area_fee"), carrier: str(f, "carrier"), lead_time: str(f, "lead_time") },
    business: { company: str(f, "company"), ceo: str(f, "ceo"), registration_no: str(f, "registration_no"), mail_order_no: str(f, "mail_order_no"), address: str(f, "address"), privacy_officer: str(f, "privacy_officer") },
    social: pairs(str(f, "social")),
    payment: { bank_name: str(f, "bank_name"), account_no: str(f, "account_no"), account_holder: str(f, "account_holder"), due_days: int(f, "due_days") },
    brand_color: str(f, "brand_color").toUpperCase(),
    seo: { title: str(f, "seo_title"), description: str(f, "seo_description"), og_image_url: str(f, "og_image_url") },
  };
  if (!site.site_name) return { ok: false, message: "쇼핑몰 이름을 입력해 주세요." };
  if (!site.payment.bank_name || !site.payment.account_no || !site.payment.account_holder) return { ok: false, message: "무통장입금 계좌(은행·계좌번호·예금주)를 입력해 주세요." };
  if (!(site.payment.due_days >= 1 && site.payment.due_days <= 14)) return { ok: false, message: "입금 기한은 1~14일 사이로 입력해 주세요." };
  if (site.logo_url && !/^(\/|https:\/\/)/.test(site.logo_url)) return { ok: false, message: "로고 이미지 경로는 / 또는 https:// 로 시작해야 합니다." };
  if (site.seo!.og_image_url && !/^(\/|https:\/\/)/.test(site.seo!.og_image_url)) return { ok: false, message: "미리보기 사진 경로는 / 또는 https:// 로 시작해야 합니다." };
  if (site.seo!.title.length > 60) return { ok: false, message: "탭 제목은 60자 이내로 입력해 주세요." };
  if (site.seo!.description.length > 160) return { ok: false, message: "미리보기 설명은 160자 이내로 입력해 주세요." };
  if (!/^#[0-9A-F]{6}$/.test(site.brand_color ?? "")) return { ok: false, message: "브랜드 포인트 컬러는 #FF4D00 처럼 # 뒤 6자리로 입력해 주세요." };
  const keywords = str(f, "keywords").split(/[,\n]/).map((s) => s.trim()).filter(Boolean);
  const shortcuts = str(f, "shortcuts").split("\n").map((l) => l.split("|").map((s) => s.trim())).filter((p) => p[0] && p[2])
    .map(([label, label_en, href, image_url]) => ({ label, label_en: label_en ?? "", href, image_url: image_url ?? "" }));
  const { error } = await db.from("site_settings").upsert([
    { key: "site", value: site },
    { key: "popular_keywords", value: keywords },
    { key: "category_shortcuts", value: shortcuts },
  ]);
  if (error) return { ok: false, message: error.message };
  refreshShop();
  return { ok: true, message: "저장했습니다. 쇼핑몰에 바로 반영됩니다." };
}
