import "server-only";
import { account } from "@/lib/data";
import { getCustomer, hasOrderAccess } from "./customer";

/**
 * 주문을 볼 수 있는 사람만 주문 정보를 돌려줍니다.
 * - 회원: 본인 주문
 * - 비회원: 주문 직후 또는 주문번호+휴대폰으로 조회한 같은 브라우저
 */
export async function getViewableOrder(orderNo: string) {
  const data = await account.getOrder(orderNo);
  if (!data) return null;
  const user = await getCustomer();
  if (user && data.order.user_id === user.id) return data;
  if (await hasOrderAccess(orderNo)) return data;
  return null;
}
