"use server";
import { adminDb } from "@/lib/admin/db";
import { str, strOrNull, type ActionState } from "@/lib/admin/form";
import { ORDER_STATUS } from "@/lib/admin/labels";
import type { OrderStatus } from "@/types/models";

export async function updateOrder(id: string, _: ActionState, f: FormData): Promise<ActionState> {
  const { db } = await adminDb();
  const status = str(f, "status") as OrderStatus;
  if (!(status in ORDER_STATUS)) return { ok: false, message: "상태를 선택해 주세요." };
  const carrier = strOrNull(f, "carrier");
  const tracking_no = strOrNull(f, "tracking_no");
  if (status === "shipping" && !tracking_no) return { ok: false, message: "배송 중으로 바꾸려면 송장번호를 입력해 주세요." };
  const { error } = await db.from("orders").update({ status, carrier, tracking_no, admin_memo: strOrNull(f, "admin_memo") }).eq("id", id);
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: "저장했습니다." };
}

/** 목록에서 여러 주문 상태 한 번에 변경 */
export async function bulkOrderStatus(_: ActionState, f: FormData): Promise<ActionState> {
  const { db } = await adminDb();
  const ids = f.getAll("ids").map(String);
  const status = str(f, "status") as OrderStatus;
  if (!ids.length) return { ok: false, message: "주문을 선택해 주세요." };
  if (!(status in ORDER_STATUS) || status === "shipping") return { ok: false, message: "변경할 상태를 선택해 주세요. (배송 중은 주문 상세에서 송장과 함께 변경)" };
  const { error } = await db.from("orders").update({ status }).in("id", ids);
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: `${ids.length}건을 '${ORDER_STATUS[status].label}'(으)로 변경했습니다.` };
}
