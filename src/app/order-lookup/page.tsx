import type { Metadata } from "next";
import { OrderLookupForm } from "@/components/account/order-lookup-form";

export const metadata: Metadata = { title: "비회원 주문조회", robots: { index: false } };

export default function OrderLookupPage() {
  return (
    <div className="container-x max-w-md py-12 md:py-20">
      <p className="eyebrow text-center">ORDER LOOKUP</p>
      <h1 className="mt-2 mb-10 text-center text-2xl font-semibold">비회원 주문조회</h1>
      <OrderLookupForm />
    </div>
  );
}
