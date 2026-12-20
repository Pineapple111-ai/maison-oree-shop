import Image from "next/image";
import Link from "next/link";
import type { HomepageSection } from "@/types/models";
import { catalog, content } from "@/lib/data";
import { Hero } from "@/components/home/hero";
import { ProductSection, SectionHeading } from "@/components/product/product-section";
import { AllProducts } from "@/components/home/all-products";
import { ReviewMarquee } from "@/components/home/review-marquee";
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
        <section key={s.id} className="container-x pt-7 pb-2 md:pt-10">
          <ul className="grid grid-cols-4 gap-x-2 gap-y-4 md:grid-cols-8 md:gap-4">
            {items.map((c) => (
              <li key={c.href}>
                <Link href={c.href} className="group block text-center">
                  <span className="relative mx-auto block aspect-square w-full max-w-[96px] overflow-hidden rounded-full bg-ivory">
                    <Image src={c.image_url} alt="" fill sizes="96px" className="object-cover transition-transform duration-300 group-hover:scale-[1.04]" />
                  </span>
                  <span className="mt-2 block text-[12px] font-medium md:text-[13px]">{c.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      );
    }
    case "popular_brands": {
      // 관리자 페이지의 브랜드 노출 순서(display_order)를 그대로 따릅니다
      const brands = (await catalog.getBrands()).slice(0, s.limit);
      return (
        <section key={s.id} className="container-x py-8 md:py-12">
          <SectionHeading titleEn={s.title_en} title={`${s.title} ${brands.length}개`} href={s.view_all_url} hrefLabel="전체 브랜드" />
          <ul className="grid grid-cols-3 border-t border-l border-line md:grid-cols-4 lg:grid-cols-6">
            {brands.map((b, i) => (
              <li key={b.id} className={i >= 12 ? "hidden border-r border-b border-line md:block" : "border-r border-b border-line"}>
                <Link href={`/brands/${b.slug}`} className="flex h-12 items-center justify-between gap-2 px-2.5 transition-colors hover:bg-ivory md:h-16 md:px-4">
                  <span className="min-w-0">
                    <span className="block truncate text-[11px] font-semibold tracking-[0.04em] md:text-[13px]">{b.name}</span>
                    <span className="hidden truncate text-[11px] text-warmgrey md:block">{b.name_ko}</span>
                  </span>
                  <span className="hidden shrink-0 text-[11px] text-mute tabular-nums md:inline">{b.product_count}</span>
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
      return <ProductSection key={s.id} title={s.title ?? ""} titleEn={s.title_en} subtitle={s.subtitle} href={s.view_all_url} products={res.items} layout={s.type === "product_grid" ? "grid" : "rail"} dense />;
    }
    case "editorial": {
      const cols = (await catalog.listCollections()).filter((c) => c.kind !== "system").slice(0, s.limit);
      return (
        <section key={s.id} className="container-x py-8 md:py-12">
          <SectionHeading titleEn={s.title_en} title={s.title} />
          <ul className="grid grid-cols-2 gap-x-2.5 gap-y-6 md:gap-4 lg:grid-cols-4">
            {cols.map((c) => (
              <li key={c.id}>
                <Link href={`/collections/${c.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden bg-ivory">
                    {c.cover_image_url && <Image src={c.cover_image_url} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />}
                  </div>
                  <h3 className="mt-3 text-[14px] font-semibold md:text-[15px]">{c.title}</h3>
                  {c.subtitle && <p className="mt-0.5 line-clamp-1 text-[12px] text-warmgrey md:text-[13px]">{c.subtitle}</p>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      );
    }
    case "review_board": {
      const reviews = await content.getRecentReviews(s.limit);
      const products = await catalog.getProductSummariesByIds(reviews.map((r) => r.product_id));
      const byId = new Map(products.map((p) => [p.id, p]));
      const rows = reviews.flatMap((r) => {
        const product = byId.get(r.product_id);
        return product ? [{ review: r, product }] : [];
      });
      if (!rows.length) return null;
      return (
        <section key={s.id} className="py-10 md:py-16">
          <div className="container-x">
            <SectionHeading titleEn={s.title_en} title={s.title} href={s.view_all_url} hrefLabel="리뷰 더보기" />
          </div>
          <ReviewMarquee rows={rows} />
          {s.view_all_url && (
            <div className="container-x mt-6 text-center md:hidden">
              <Link href={s.view_all_url} className="inline-flex h-10 items-center border border-line px-5 text-[12px] text-charcoal">리뷰 더보기</Link>
            </div>
          )}
        </section>
      );
    }
    case "all_products": {
      const res = await catalog.listProducts({ page: 1, pageSize: s.limit, sort: "recommended" });
      return (
        <section key={s.id} className="container-x py-10 md:py-16">
          <SectionHeading titleEn={s.title_en} title={s.title} />
          <AllProducts initial={res.items} total={res.total} totalPages={res.totalPages} pageSize={s.limit} />
        </section>
      );
    }
    case "recently_viewed":
      return <RecentlyViewedRail key={s.id} title={s.title ?? "최근 본 상품"} titleEn={s.title_en ?? "RECENTLY VIEWED"} limit={s.limit} />;
    default:
      return null;
  }
}
