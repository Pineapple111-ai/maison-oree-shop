import type { Metadata } from "next";
import { content } from "@/lib/data";
import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = { title: "장바구니", robots: { index: false } };

export default async function CartPage() {
  const settings = await content.getSiteSettings();
  return (
    <>
      <div className="container-x py-8 md:py-12">
        <h1 className="text-2xl font-semibold">장바구니</h1>
      </div>
      <CartView shipping={settings.shipping} />
    </>
  );
}
