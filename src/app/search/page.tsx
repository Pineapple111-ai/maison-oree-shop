import type { Metadata } from "next";
import Link from "next/link";
import { catalog, content } from "@/lib/data";
import { ProductListing } from "@/components/listing/product-listing";
import { ProductGrid } from "@/components/product/product-grid";
import { SearchTracker } from "@/components/search/search-tracker";

export async function generateMetadata({ searchParams }: PageProps<"/search">): Promise<Metadata> {
  const q = (await searchParams).q;
  return { title: q ? `‘${q}’ 검색 결과` : "검색", robots: { index: false, follow: true } };
}

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q)?.trim() ?? "";

  if (!q) {
    const keywords = await content.getPopularKeywords();
    return (
      <div className="container-x py-16 text-center">
        <h1 className="text-xl font-semibold">검색어를 입력해 주세요</h1>
        <ul className="mt-8 flex flex-wrap justify-center gap-2">
          {keywords.map((k) => (
            <li key={k}><Link href={`/search?q=${encodeURIComponent(k)}`} className="inline-block border border-line px-4 py-2 text-sm">{k}</Link></li>
          ))}
        </ul>
      </div>
    );
  }

  const [similar, fallback] = await Promise.all([
    catalog.similarKeywords(q),
    catalog.listProducts({ collection: "best", pageSize: 8, sort: "popular" }),
  ]);

  return (
    <>
      <SearchTracker q={q} />
      <div className="container-x pt-8 pb-6 md:pt-12 md:text-center">
        <p className="eyebrow mb-2">SEARCH</p>
        <h1 className="text-[22px] font-semibold md:text-[28px]">‘{q}’ 검색 결과</h1>
      </div>
      <ProductListing
        fixed={{ q }}
        searchParams={sp}
        basePath="/search"
        config={{ locked: [], categoryMode: "param" }}
        empty={
          <div className="py-16">
            <div className="text-center">
              <p className="text-[15px] font-medium">‘{q}’에 대한 검색 결과가 없습니다.</p>
              <p className="mt-2 text-sm text-warmgrey">철자를 확인하거나 브랜드명·상품코드로 검색해 보세요.</p>
              {similar.length > 0 && (
                <div className="mt-6">
                  <p className="mb-3 text-sm">혹시 이것을 찾으셨나요?</p>
                  <ul className="flex flex-wrap justify-center gap-2">
                    {similar.map((s) => (
                      <li key={s}><Link href={`/search?q=${encodeURIComponent(s)}`} className="inline-block border border-ink px-4 py-2 text-sm">{s}</Link></li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <h2 className="mt-16 mb-6 text-base font-semibold">이런 상품은 어떠세요?</h2>
            <ProductGrid products={fallback.items} />
          </div>
        }
      />
    </>
  );
}
