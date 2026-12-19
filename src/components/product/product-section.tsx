import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ProductSummary } from "@/types/view";
import { ProductRail } from "./product-rail";
import { ProductGrid } from "./product-grid";

/** 섹션 머리글 (영문 타이틀 + 한글 설명 + 전체보기) */
export function SectionHeading({ titleEn, title, href, hrefLabel = "전체보기" }: { titleEn?: string | null; title?: string | null; href?: string | null; hrefLabel?: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4 border-b border-ink pb-3 md:mb-7">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        {titleEn ? (
          <>
            <h2 className="font-display text-[20px] leading-none font-medium tracking-[0.06em] md:text-[24px]">{titleEn}</h2>
            {title && <p className="text-[12px] text-warmgrey md:text-[13px]">{title}</p>}
          </>
        ) : (
          title && <h2 className="text-[16px] font-semibold md:text-lg">{title}</h2>
        )}
      </div>
      {href && (
        <Link href={href} className="inline-flex shrink-0 items-center text-[12px] text-charcoal hover:text-ink md:text-[13px]">
          {hrefLabel}
          <ChevronRight className="size-3.5" />
        </Link>
      )}
    </div>
  );
}

/** 메인·상세 공통 상품 섹션 (타이틀 + 전체보기 + 레일/그리드) */
export function ProductSection({
  title,
  titleEn,
  subtitle,
  href,
  products,
  layout = "rail",
  dense,
}: {
  title: string;
  titleEn?: string | null;
  subtitle?: string | null;
  href?: string | null;
  products: ProductSummary[];
  layout?: "rail" | "grid";
  dense?: boolean;
}) {
  if (!products.length) return null;
  return (
    <section className={dense ? "container-x py-8 md:py-12" : "container-x py-12 md:py-20"}>
      <SectionHeading titleEn={titleEn ?? null} title={subtitle ? `${title} · ${subtitle}` : title} href={href} />
      {layout === "rail" ? <ProductRail products={products} /> : <ProductGrid products={products} dense={dense} />}
    </section>
  );
}
