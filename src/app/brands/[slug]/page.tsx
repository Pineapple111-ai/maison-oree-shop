import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { catalog } from "@/lib/data";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { ProductListing } from "@/components/listing/product-listing";

type Props = PageProps<"/brands/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = await catalog.getBrandBySlug((await params).slug);
  if (!b) return {};
  return { title: `${b.name} ${b.name_ko}`, description: b.description ?? undefined, alternates: { canonical: `/brands/${b.slug}` } };
}

export default async function BrandPage({ params, searchParams }: Props) {
  const brand = await catalog.getBrandBySlug((await params).slug);
  if (!brand) notFound();
  const sp = await searchParams;
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        {brand.cover_image_url && <Image src={brand.cover_image_url} alt="" fill priority sizes="100vw" className="object-cover opacity-40" />}
        <div className="relative container-x py-12 md:py-20">
          <div className="[&_*]:!text-white/70"><Breadcrumbs items={[{ label: "브랜드", href: "/brands" }, { label: brand.name }]} /></div>
          <h1 className="mt-8 font-display text-4xl tracking-[0.1em] md:text-6xl">{brand.name}</h1>
          <p className="mt-2 text-sm text-white/70">{brand.name_ko}{brand.country && ` · ${brand.country}`}</p>
          {brand.description && <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/85">{brand.description}</p>}
        </div>
      </section>
      <div className="h-6 md:h-10" />
      <ProductListing
        fixed={{ brand: [brand.slug] }}
        searchParams={sp}
        basePath={`/brands/${brand.slug}`}
        config={{ locked: ["brand"], categoryMode: "param" }}
      />
    </>
  );
}
