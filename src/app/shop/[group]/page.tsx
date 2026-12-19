import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ProductGroup } from "@/types/models";
import { GROUP_LABELS, PRODUCT_GROUPS } from "@/lib/constants";
import { catalog } from "@/lib/data";
import { ProductListing } from "@/components/listing/product-listing";
import { ListingHeader } from "@/components/listing/listing-header";

type Props = PageProps<"/shop/[group]">;

export function generateStaticParams() {
  return PRODUCT_GROUPS.map((group) => ({ group }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { group } = await params;
  if (!PRODUCT_GROUPS.includes(group as ProductGroup)) return {};
  const g = GROUP_LABELS[group as ProductGroup];
  return { title: `${g.ko} (${g.en})`, description: `남성·여성 프리미엄 ${g.ko} 컬렉션`, alternates: { canonical: `/shop/${group}` } };
}

export default async function ShopGroupPage({ params, searchParams }: Props) {
  const { group } = await params;
  if (!PRODUCT_GROUPS.includes(group as ProductGroup)) notFound();
  const g = group as ProductGroup;
  const sp = await searchParams;
  const tree = await catalog.getCategoryTree();
  const tabs = [
    { label: "전체", href: `/shop/${g}`, active: !sp.gender },
    ...tree.map((root) => ({ label: root.name, href: `/shop/${g}?gender=${root.slug}`, active: sp.gender === root.slug })),
  ];
  return (
    <>
      <ListingHeader crumbs={[{ label: GROUP_LABELS[g].ko }]} eyebrow={GROUP_LABELS[g].en} title={GROUP_LABELS[g].ko} tabs={tabs} />
      <ProductListing fixed={{ group: [g] }} searchParams={sp} basePath={`/shop/${g}`} config={{ locked: ["group"], categoryMode: "param" }} />
    </>
  );
}
