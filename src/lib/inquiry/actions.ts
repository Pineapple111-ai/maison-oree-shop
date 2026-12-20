"use server";

import { getCustomer } from "@/lib/auth/customer";
import { createAdminClient, isSupabaseDataReady } from "@/lib/supabase/admin";
import { maskName } from "@/lib/admin/labels";
import { isValidPhone } from "@/lib/format";

export type InquiryResult = { ok: boolean; message: string };
const FAIL: InquiryResult = { ok: false, message: "문의 등록 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요." };

/** 1:1 문의 (회원·비회원 모두 가능. 비회원은 연락처를 본문에 함께 저장) */
export async function createOneToOneInquiry(form: { category: string; orderNo: string; name: string; phone: string; title: string; body: string }): Promise<InquiryResult> {
  if (!isSupabaseDataReady) return FAIL;
  const title = form.title.trim().slice(0, 80);
  const body = form.body.trim().slice(0, 2000);
  const name = form.name.trim().slice(0, 30);
  if (!form.category || !title || !body || !name) return { ok: false, message: "필수 항목을 입력해 주세요." };
  if (!isValidPhone(form.phone)) return { ok: false, message: "휴대폰 번호를 010-0000-0000 형식으로 입력해 주세요." };
  const user = await getCustomer();
  const contact = [`이름: ${name}`, `연락처: ${form.phone}`, form.orderNo.trim() && `주문번호: ${form.orderNo.trim().slice(0, 30)}`].filter(Boolean).join(" · ");
  const { error } = await createAdminClient().from("inquiries").insert({
    kind: "one_to_one", user_id: user?.id ?? null, author_masked: maskName(name), category: form.category.slice(0, 20),
    title, body: `${body}\n\n[${contact}]`, is_secret: true,
  });
  if (error) return FAIL;
  return { ok: true, message: user ? "문의가 접수되었습니다. 답변은 마이페이지 ‘상품 문의 내역’에서 확인할 수 있습니다." : "문의가 접수되었습니다. 남겨주신 연락처로 답변드리겠습니다." };
}

/** 상품 문의 (회원만) */
export async function createProductInquiry(form: { productId: string; category: string; title: string; body: string; isSecret: boolean }): Promise<InquiryResult> {
  if (!isSupabaseDataReady) return FAIL;
  const user = await getCustomer();
  if (!user) return { ok: false, message: "로그인 후 문의할 수 있습니다." };
  const title = form.title.trim().slice(0, 60);
  const body = form.body.trim().slice(0, 1000);
  if (!form.category || !title || !body) return { ok: false, message: "필수 항목을 입력해 주세요." };
  const db = createAdminClient();
  const { data: p } = await db.from("products").select("id").eq("id", form.productId).maybeSingle();
  if (!p) return { ok: false, message: "상품을 찾을 수 없습니다." };
  const { error } = await db.from("inquiries").insert({
    kind: "product", product_id: p.id, user_id: user.id, author_masked: maskName(user.name || user.email.split("@")[0]),
    category: form.category.slice(0, 20), title, body, is_secret: form.isSecret,
  });
  if (error) return FAIL;
  return { ok: true, message: "문의가 등록되었습니다. 답변은 마이페이지 ‘상품 문의 내역’에서 확인할 수 있습니다." };
}
