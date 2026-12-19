import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { catalog } from "@/lib/data";
import { ProductListing } from "@/components/listing/product-listing";
import { ListingHeader } from "@/components/listing/listing-header";

type Props = PageProps<"/collections/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await catalog.getCollection((await params).slug);
  if (!c) return {};
  return { title: c.title, description: c.subtitle ?? c.description ?? undefined, alternates: { canonical: `/collections/${c.slug}` } };
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const c = await catalog.getCollection((await params).slug);
  if (!c) notFound();
  const sp = await searchParams;
  const system = await catalog.listCollections("system");
  return (
    <>
      {c.cover_image_url && (
        <div className="relative h-56 overflow-hidden bg-ivory md:h-80">
          <Image src={c.cover_image_url} alt="" fill priority sizes="100vw" className="object-cover" />
        </div>
      )}
      <ListingHeader
        crumbs={[{ label: c.title }]}
        eyebrow={c.title_en}
        title={c.title}
        description={c.subtitle}
        tabs={c.kind === "system" ? system.map((s) => ({ label: s.title, href: `/collections/${s.slug}`, active: s.slug === c.slug })) : undefined}
      />
      <ProductListing
        fixed={{ collection: c.slug, ...(c.rule === "sale" ? { onSale: true } : {}) }}
        searchParams={sp}
        basePath={`/collections/${c.slug}`}
        config={{ locked: c.rule === "sale" ? ["sale"] : [], categoryMode: "param" }}
      />
    </>
  );
}
