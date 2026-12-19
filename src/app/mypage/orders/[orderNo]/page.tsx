import { notFound } from "next/navigation";
import { account } from "@/lib/data";
import { OrderDetail } from "@/components/account/order-detail";

export default async function OrderDetailPage({ params }: PageProps<"/mypage/orders/[orderNo]">) {
  const data = await account.getOrder((await params).orderNo);
  if (!data) notFound();
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">주문 상세</h1>
      <OrderDetail order={data.order} items={data.items} />
    </>
  );
}
