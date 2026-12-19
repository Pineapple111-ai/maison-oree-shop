import Link from "next/link";
import type { ProductSummary } from "@/types/view";
import { ProductRail } from "./product-rail";
import { ProductGrid } from "./product-grid";

/** 메인·상세 공통 상품 섹션 (타이틀 + 전체보기 + 레일/그리드) */
export function ProductSection({
  title,
  titleEn,
  subtitle,
  href,
  products,
  layout = "rail",
}: {
  title: string;
  titleEn?: string | null;
  subtitle?: string | null;
  href?: string | null;
  products: ProductSummary[];
  layout?: "rail" | "grid";
}) {
  if (!products.length) return null;
  return (
    <section className="container-x py-12 md:py-20">
      <div className="mb-6 flex items-end justify-between gap-4 md:mb-10">
        <div>
          {titleEn && <p className="section-title">{titleEn}</p>}
          <h2 className={titleEn ? "mt-2 text-[13px] text-warmgrey" : "text-lg font-semibold md:text-xl"}>
            {title}
            {subtitle && <span className="hidden md:inline"> · {subtitle}</span>}
          </h2>
        </div>
        {href && (
          <Link href={href} className="shrink-0 text-[13px] text-charcoal underline underline-offset-4 hover:text-ink">전체보기</Link>
        )}
      </div>
      {layout === "rail" ? <ProductRail products={products} /> : <ProductGrid products={products} />}
    </section>
  );
}
