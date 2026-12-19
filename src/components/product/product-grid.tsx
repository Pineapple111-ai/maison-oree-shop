import type { ProductSummary } from "@/types/view";
import { cn } from "@/lib/utils";
import { ProductCard } from "./product-card";

/** 모바일 2 · 태블릿 3 · PC 4 · 대형 PC 5열 */
export function ProductGrid({ products, className, priorityCount = 0, dense }: { products: ProductSummary[]; className?: string; priorityCount?: number; dense?: boolean }) {
  return (
    <div
      className={cn(
        dense
          ? "grid grid-cols-2 gap-x-2.5 gap-y-8 md:grid-cols-4 md:gap-x-4 md:gap-y-10 lg:grid-cols-5"
          : "grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-3 md:gap-x-5 md:gap-y-12 lg:grid-cols-4 3xl:grid-cols-5",
        className,
      )}
    >
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < priorityCount} />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-3 md:gap-x-5 lg:grid-cols-4 3xl:grid-cols-5">
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <div className="aspect-[4/5] animate-pulse bg-ivory-deep" />
          <div className="mt-3 h-3 w-1/3 animate-pulse bg-ivory-deep" />
          <div className="mt-2 h-3 w-4/5 animate-pulse bg-ivory-deep" />
          <div className="mt-2 h-3 w-1/2 animate-pulse bg-ivory-deep" />
        </div>
      ))}
    </div>
  );
}
