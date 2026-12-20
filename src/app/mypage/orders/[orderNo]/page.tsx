import { notFound } from "next/navigation";
import { content } from "@/lib/data";
import { getCustomer } from "@/lib/auth/customer";
import { getViewableOrder } from "@/lib/auth/order-access";
import { OrderDetail } from "@/components/account/order-detail";
import { BankTransferInfo } from "@/components/order/bank-transfer-info";

export default async function OrderDetailPage({ params }: PageProps<"/mypage/orders/[orderNo]">) {
  const [data, user, settings] = await Promise.all([getViewableOrder((await params).orderNo), getCustomer(), content.getSiteSettings()]);
  if (!data || !user || data.order.user_id !== user.id) notFound();
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">주문 상세</h1>
      <div className="mb-8"><BankTransferInfo order={data.order} bank={settings.payment} /></div>
      <OrderDetail order={data.order} items={data.items} />
    </>
  );
}
