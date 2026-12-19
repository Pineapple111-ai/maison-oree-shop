import { Suspense } from "react";
import type { ProductQuery } from "@/types/view";
import { catalog } from "@/lib/data";
import { parseProductQuery, type RawSearchParams } from "@/lib/listing/params";
import { ProductGrid } from "@/components/product/product-grid";
import { EmptyState } from "@/components/ui/misc";
import { FilterPanel, type FilterConfig } from "./filter-panel";
import { ListingProvider, ListingResults } from "./listing-context";
import { ListingToolbar } from "./toolbar";
import { Pagination } from "./pagination";

/**
 * 모든 상품 목록 페이지(카테고리/상품군/브랜드/컬렉션/검색)의 공통 구현.
 * fixed: 페이지가 고정하는 조건 (URL 쿼리로 덮어쓸 수 없음)
 */
export async function ProductListing({
  fixed,
  searchParams,
  basePath,
  config,
  empty,
}: {
  fixed: Partial<ProductQuery>;
  searchParams: RawSearchParams;
  basePath: string;
  config: FilterConfig;
  empty?: React.ReactNode;
}) {
  const query: ProductQuery = { ...parseProductQuery(searchParams), ...stripUndefined(fixed) };
  const result = await catalog.listProducts(query);

  return (
    <Suspense>
      <ListingProvider>
        <div className="container-x lg:grid lg:grid-cols-[220px_1fr] lg:gap-12 xl:grid-cols-[240px_1fr]">
          <aside className="hidden lg:block" aria-label="필터">
            <div className="sticky top-36 max-h-[calc(100dvh-160px)] overflow-y-auto pr-2 pb-10">
              <FilterPanel facets={result.facets} config={config} />
            </div>
          </aside>
          <div className="min-w-0">
            <ListingToolbar total={result.total} facets={result.facets} config={config} />
            <ListingResults>
              {result.items.length ? (
                <ProductGrid products={result.items} className="mt-4" priorityCount={4} />
              ) : (
                empty ?? <EmptyState title="조건에 맞는 상품이 없습니다." description="필터를 변경하거나 해제해 보세요." />
              )}
            </ListingResults>
            <Pagination page={result.page} totalPages={result.totalPages} basePath={basePath} searchParams={searchParams} />
          </div>
        </div>
      </ListingProvider>
    </Suspense>
  );
}

function stripUndefined<T extends object>(o: T): Partial<T> {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && !(Array.isArray(v) && v.length === 0))) as Partial<T>;
}
