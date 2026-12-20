"use server";

import { revalidatePath } from "next/cache";
import { getCustomer } from "@/lib/auth/customer";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isValidPhone } from "@/lib/format";

export type MyResult = { ok: boolean; message: string };
const LOGIN: MyResult = { ok: false, message: "로그인이 필요합니다. 다시 로그인해 주세요." };
const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

/** 회원정보 수정 (이름·휴대폰·마케팅 수신, 새 비밀번호) */
export async function updateProfileAction(_: MyResult | null, f: FormData): Promise<MyResult> {
  const user = await getCustomer();
  if (!user) return LOGIN;
  const name = s(f, "name");
  const phone = s(f, "phone");
  const password = String(f.get("password") ?? "");
  if (!name) return { ok: false, message: "이름을 입력해 주세요." };
  if (!isValidPhone(phone)) return { ok: false, message: "휴대폰 번호를 010-0000-0000 형식으로 입력해 주세요." };
  if (password && password.length < 8) return { ok: false, message: "새 비밀번호는 8자 이상이어야 합니다." };

  const { error } = await createAdminClient().from("customer_profiles").upsert({ auth_user_id: user.id, name, phone, marketing_opt_in: f.get("marketing") === "on" });
  if (error) return { ok: false, message: "저장 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." };
  if (password) {
    const { error: pwErr } = await (await createClient()).auth.updateUser({ password });
    if (pwErr) return { ok: false, message: "정보는 저장했지만 비밀번호 변경에 실패했습니다. 이전과 다른, 더 복잡한 비밀번호로 다시 시도해 주세요." };
  }
  revalidatePath("/mypage", "layout");
  return { ok: true, message: password ? "회원정보와 비밀번호를 변경했습니다." : "회원정보를 저장했습니다." };
}

/** 배송지 추가 */
export async function addAddressAction(_: MyResult | null, f: FormData): Promise<MyResult> {
  const user = await getCustomer();
  if (!user) return LOGIN;
  const row = {
    user_id: user.id,
    label: s(f, "label") || "배송지",
    recipient: s(f, "recipient"),
    phone: s(f, "phone"),
    zipcode: s(f, "zipcode"),
    address1: s(f, "address1"),
    address2: s(f, "address2"),
    is_default: f.get("is_default") === "on",
  };
  if (!row.recipient || !row.zipcode || !row.address1) return { ok: false, message: "받는 분, 우편번호, 주소를 입력해 주세요." };
  if (!isValidPhone(row.phone)) return { ok: false, message: "휴대폰 번호를 010-0000-0000 형식으로 입력해 주세요." };
  const db = createAdminClient();
  const { count } = await db.from("customer_addresses").select("id", { count: "exact", head: true }).eq("user_id", user.id);
  if ((count ?? 0) >= 10) return { ok: false, message: "배송지는 10개까지 저장할 수 있습니다." };
  if (!count) row.is_default = true;
  if (row.is_default) await db.from("customer_addresses").update({ is_default: false }).eq("user_id", user.id);
  const { error } = await db.from("customer_addresses").insert(row);
  if (error) return { ok: false, message: "저장 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." };
  revalidatePath("/mypage/addresses");
  return { ok: true, message: "배송지를 추가했습니다." };
}

export async function deleteAddressAction(id: string) {
  const user = await getCustomer();
  if (!user) return;
  await createAdminClient().from("customer_addresses").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/mypage/addresses");
}

export async function setDefaultAddressAction(id: string) {
  const user = await getCustomer();
  if (!user) return;
  const db = createAdminClient();
  await db.from("customer_addresses").update({ is_default: false }).eq("user_id", user.id);
  await db.from("customer_addresses").update({ is_default: true }).eq("id", id).eq("user_id", user.id);
  revalidatePath("/mypage/addresses");
}
