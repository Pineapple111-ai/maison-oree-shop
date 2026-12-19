import type { Metadata } from "next";
import { catalog } from "@/lib/data";
import { BrandDirectory } from "@/components/brand/brand-directory";
import { ListingHeader } from "@/components/listing/listing-header";

export const metadata: Metadata = {
  title: "브랜드",
  description: "인기 브랜드부터 A–Z, 가나다순까지 모든 브랜드를 찾아보세요.",
  alternates: { canonical: "/brands" },
};

export default async function BrandsPage({ searchParams }: PageProps<"/brands">) {
  const sp = await searchParams;
  const brands = await catalog.getBrands();
  const mode = sp.sort === "az" ? "az" : sp.sort === "ko" ? "ko" : "popular";
  return (
    <>
      <ListingHeader crumbs={[{ label: "브랜드" }]} eyebrow="BRANDS" title="브랜드" description={`${brands.length}개 브랜드`} />
      <BrandDirectory brands={brands} initialMode={mode} />
    </>
  );
}
