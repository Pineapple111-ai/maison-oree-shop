"use server";

import { redirect } from "next/navigation";
import { account } from "@/lib/data";
import { grantOrderAccess } from "@/lib/auth/customer";

const digits = (v: string) => v.replace(/\D/g, "");

/** 비회원 주문조회: 주문번호와 주문자 휴대폰이 모두 맞을 때만 열람 권한을 줍니다 */
export async function lookupOrderAction(form: { orderNo: string; phone: string }): Promise<{ error: string }> {
  const orderNo = form.orderNo.trim().toUpperCase();
  const phone = digits(form.phone);
  if (!orderNo || phone.length < 10) return { error: "주문번호와 휴대폰 번호를 확인해 주세요." };
  const data = await account.getOrder(orderNo);
  if (!data || digits(data.order.orderer_phone) !== phone) return { error: "일치하는 주문이 없습니다. 주문번호와 주문자 휴대폰 번호를 확인해 주세요." };
  await grantOrderAccess(orderNo);
  redirect(`/order-lookup/${encodeURIComponent(orderNo)}`);
}
