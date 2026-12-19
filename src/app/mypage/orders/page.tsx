import type { Metadata } from "next";
import { account } from "@/lib/data";
import { OrderList } from "@/components/account/order-list";

export const metadata: Metadata = { title: "주문 내역" };

export default async function OrdersPage() {
  const user = await account.getCurrentUser();
  const orders = user ? await account.getOrders(user.id) : [];
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">주문 내역 · 배송조회</h1>
      <OrderList orders={orders} />
    </>
  );
}
