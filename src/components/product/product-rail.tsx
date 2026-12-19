"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductSummary } from "@/types/view";
import { ProductCard } from "./product-card";

/** 가로 스크롤 상품 목록 (모바일 스와이프 / PC 화살표) */
export function ProductRail({ products }: { products: ProductSummary[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div className="group/rail relative">
      <div ref={ref} className="scrollbar-none -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto scroll-smooth px-4 md:mx-0 md:scroll-px-0 md:gap-5 md:px-0">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} className="w-[42%] shrink-0 snap-start sm:w-[30%] lg:w-[calc(25%-15px)] 3xl:w-[calc(20%-16px)]" />
        ))}
      </div>
      <button onClick={() => scroll(-1)} aria-label="이전" className="absolute top-[38%] -left-5 hidden size-10 items-center justify-center border border-line bg-white opacity-0 transition-opacity group-hover/rail:opacity-100 lg:inline-flex">
        <ChevronLeft className="size-4" />
      </button>
      <button onClick={() => scroll(1)} aria-label="다음" className="absolute top-[38%] -right-5 hidden size-10 items-center justify-center border border-line bg-white opacity-0 transition-opacity group-hover/rail:opacity-100 lg:inline-flex">
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}
