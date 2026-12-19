import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/misc";
import { SavedProducts } from "@/components/account/saved-products";

export const metadata: Metadata = { title: "찜 목록", robots: { index: false } };

export default function WishlistPage() {
  return (
    <>
      <PageHeader eyebrow="WISHLIST" title="찜 목록" />
      <div className="container-x py-8"><SavedProducts kind="wishlist" /></div>
    </>
  );
}
