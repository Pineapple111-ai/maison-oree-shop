"use server";

import { account, orders, type CreateOrderInput, type CreateOrderResult } from "@/lib/data";

/**
 * 주문 요청 생성 (Server Action).
 * - 금액은 서버에서 다시 계산합니다.
 * - 결제는 확정하지 않습니다: status = pending_payment
 *   추후 결제사 연동 시: 주문 요청 → 결제창 → 결제사 승인 → 서버에서 승인 검증 → paid 로 변경
 */
export async function createOrderAction(input: CreateOrderInput): Promise<CreateOrderResult> {
  const user = await account.getCurrentUser();
  return orders.createOrderRequest(input, user?.id ?? null);
}
