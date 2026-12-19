import Image from "next/image";
import Link from "next/link";
import type { HomepageSection } from "@/types/models";
import { catalog, content } from "@/lib/data";
import { Hero } from "@/components/home/hero";
import { ProductSection } from "@/components/product/product-section";
import { RecentlyViewedRail } from "@/components/product/recently-viewed";
import { JsonLd } from "@/components/common/json-ld";
import { SITE_URL } from "@/lib/site";

/** 배너 노출 기간 반영을 위해 5분마다 재생성 */
export const revalidate = 300;

/** 메인 페이지: homepage_sections 데이터 순서대로 렌더링 (관리자에서 순서·노출 제어) */
export default async function HomePage() {
  const [sections, settings] = await Promise.all([content.getHomepageSections(), content.getSiteSettings()]);
  const rendered = await Promise.all(sections.map((s) => renderSection(s)));
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: settings.site_name,
          url: SITE_URL,
          potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/search?q={search_term_string}`, "query-input": "required name=search_term_string" },
        }}
      />
      {rendered}
    </>
  );
}

async function renderSection(s: HomepageSection) {
  switch (s.type) {
    case "hero": {
      const banners = await content.getBanners("hero");
      return <Hero key={s.id} banners={banners.slice(0, s.limit)} />;
    }
    case "category_shortcuts": {
      const items = (await content.getCategoryShortcuts()).slice(0, s.limit);
      return (
        <section key={s.id} className="container-x pt-10 pb-4 md:pt-16">
          <ul className="scrollbar-none -mx-4 flex gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-8 md:gap-5 md:px-0">
            {items.map((c) => (
              <li key={c.href} className="w-[22%] shrink-0 md:w-auto">
                <Link href={c.href} className="group block text-center">
                  <span className="relative block aspect-square overflow-hidden rounded-full bg-ivory">
                    <Image src={c.image_url} alt="" fill sizes="(min-width:768px) 12vw, 22vw" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                  </span>
                  <span className="mt-2.5 block text-[12px] font-medium md:text-[13px]">{c.label}</span>
                  <span className="hidden font-display text-[11px] tracking-[0.14em] text-warmgrey md:block">{c.label_en}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      );
    }
    case "popular_brands": {
      const brands = (await catalog.getBrands()).filter((b) => b.is_popular).slice(0, s.limit);
      return (
        <section key={s.id} className="container-x py-12 md:py-20">
          <div className="mb-6 flex items-end justify-between md:mb-10">
            <div>
              <p className="section-title">{s.title_en}</p>
              <h2 className="mt-2 text-[13px] text-warmgrey">{s.title}</h2>
            </div>
            {s.view_all_url && <Link href={s.view_all_url} className="text-[13px] text-charcoal underline underline-offset-4">전체 브랜드</Link>}
          </div>
          <ul className="grid grid-cols-2 border-t border-l border-line sm:grid-cols-3 lg:grid-cols-6">
            {brands.map((b) => (
              <li key={b.id} className="border-r border-b border-line">
                <Link href={`/brands/${b.slug}`} className="group flex h-24 flex-col items-center justify-center px-3 text-center transition-colors hover:bg-ivory md:h-32">
                  <span className="font-display text-[17px] tracking-[0.1em] md:text-xl">{b.name}</span>
                  <span className="mt-1 text-[11px] text-warmgrey">{b.name_ko} · {b.product_count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      );
    }
    case "product_carousel":
    case "product_grid": {
      if (!s.source) return null;
      const res =
        s.source.kind === "collection"
          ? await catalog.listProducts({ collection: s.source.slug, pageSize: s.limit, sort: s.source.slug === "new" ? "newest" : "popular", inStock: true })
          : await catalog.listProducts({ gender: s.source.gender ? [s.source.gender] : undefined, group: s.source.group ? [s.source.group] : undefined, sort: s.source.sort, pageSize: s.limit, inStock: true });
      return (
        <div key={s.id} className={s.type === "product_grid" ? "bg-ivory/60" : undefined}>
          <ProductSection title={s.title ?? ""} titleEn={s.title_en} subtitle={s.subtitle} href={s.view_all_url} products={res.items} layout={s.type === "product_grid" ? "grid" : "rail"} />
        </div>
      );
    }
    case "editorial": {
      const cols = (await catalog.listCollections()).filter((c) => c.kind !== "system").slice(0, s.limit);
      return (
        <section key={s.id} className="container-x py-12 md:py-20">
          <div className="mb-6 md:mb-10">
            <p className="section-title">{s.title_en}</p>
            <h2 className="mt-2 text-[13px] text-warmgrey">{s.title}</h2>
          </div>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-8 md:gap-5 lg:grid-cols-4">
            {cols.map((c) => (
              <li key={c.id}>
                <Link href={`/collections/${c.slug}`} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden bg-ivory">
                    {c.cover_image_url && <Image src={c.cover_image_url} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.02]" />}
                  </div>
                  <p className="mt-4 font-display text-[13px] tracking-[0.2em] text-warmgrey">{c.title_en}</p>
                  <h3 className="mt-1 text-base font-medium md:text-lg">{c.title}</h3>
                  {c.subtitle && <p className="mt-1 text-[13px] text-charcoal md:text-sm">{c.subtitle}</p>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      );
    }
    case "recently_viewed":
      return <RecentlyViewedRail key={s.id} title={s.title ?? "최근 본 상품"} titleEn={s.title_en ?? "RECENTLY VIEWED"} limit={s.limit} />;
    default:
      return null;
  }
}
