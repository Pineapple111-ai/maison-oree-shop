import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/misc";
import { SavedProducts } from "@/components/account/saved-products";

export const metadata: Metadata = { title: "최근 본 상품", robots: { index: false } };

export default function RecentPage() {
  return (
    <>
      <PageHeader eyebrow="RECENTLY VIEWED" title="최근 본 상품" description="최근 30개까지 보관됩니다." />
      <div className="container-x py-8"><SavedProducts kind="recent" /></div>
    </>
  );
}
