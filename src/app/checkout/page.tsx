import type { Metadata } from "next";
import { account, content } from "@/lib/data";
import { CheckoutForm } from "@/components/cart/checkout-form";

export const metadata: Metadata = { title: "주문서", robots: { index: false } };

export default async function CheckoutPage() {
  const [settings, user] = await Promise.all([content.getSiteSettings(), account.getCurrentUser()]);
  const [addresses, coupons] = user ? await Promise.all([account.getAddresses(user.id), account.getCoupons(user.id)]) : [[], []];
  return (
    <>
      <div className="container-x py-8 md:py-12">
        <h1 className="text-2xl font-semibold">주문서</h1>
      </div>
      <CheckoutForm shipping={settings.shipping} bank={settings.payment} user={user} addresses={addresses} coupons={coupons} />
    </>
  );
}
