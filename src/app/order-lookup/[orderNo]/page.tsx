import type { Metadata } from "next";
import Link from "next/link";
import { content } from "@/lib/data";
import { getViewableOrder } from "@/lib/auth/order-access";
import { OrderDetail } from "@/components/account/order-detail";
import { BankTransferInfo } from "@/components/order/bank-transfer-info";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "주문 상세", robots: { index: false } };

export default async function GuestOrderPage({ params }: PageProps<"/order-lookup/[orderNo]">) {
  const { orderNo } = await params;
  const [data, settings] = await Promise.all([getViewableOrder(decodeURIComponent(orderNo)), content.getSiteSettings()]);
  if (!data) {
    return (
      <div className="container-x max-w-md py-16 text-center">
        <p className="text-sm text-charcoal">주문을 확인하려면 주문번호와 휴대폰 번호로 다시 조회해 주세요.</p>
        <Button asChild className="mt-6"><Link href="/order-lookup">주문조회</Link></Button>
      </div>
    );
  }
  return (
    <div className="container-x max-w-3xl py-10 md:py-16">
      <h1 className="mb-6 text-xl font-semibold">주문 상세</h1>
      <div className="mb-8"><BankTransferInfo order={data.order} bank={settings.payment} /></div>
      <OrderDetail order={data.order} items={data.items} />
    </div>
  );
}
