"use server";

import { account, orders, type CreateOrderInput, type CreateOrderResult } from "@/lib/data";
import { grantOrderAccess } from "@/lib/auth/customer";

/**
 * 주문 생성 (Server Action). 결제 수단은 무통장입금만 운영합니다.
 * - 금액은 서버에서 다시 계산합니다.
 * - 상태는 pending_payment(입금 대기)로 시작하고, 관리자가 입금 확인 후 상태를 바꿉니다.
 * - 비회원도 방금 만든 주문은 볼 수 있도록 서명된 쿠키로 열람 권한을 줍니다.
 */
export async function createOrderAction(input: CreateOrderInput): Promise<CreateOrderResult> {
  const user = await account.getCurrentUser();
  const res = await orders.createOrderRequest(input, user?.id ?? null);
  if (res.ok) await grantOrderAccess(res.orderNo);
  return res;
}
