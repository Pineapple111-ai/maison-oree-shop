import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import type { Review } from "@/types/models";
import type { ProductSummary } from "@/types/view";
import { formatDate } from "@/lib/format";

/** 리뷰 게시판 — PC 표, 모바일 목록 */
export function ReviewBoard({ rows }: { rows: { review: Review; product: ProductSummary }[] }) {
  return (
    <div className="border-t-2 border-ink">
      <div className="hidden grid-cols-[88px_160px_1fr_90px_110px_100px] border-b border-line py-3 text-center text-[12px] text-warmgrey md:grid">
        <span>상품</span>
        <span>브랜드</span>
        <span>내용</span>
        <span>작성자</span>
        <span>작성일</span>
        <span>평점</span>
      </div>
      <ul>
        {rows.map(({ review: r, product: p }) => (
          <li key={r.id} className="border-b border-line">
            <Link
              href={`/products/${p.slug}#reviews`}
              className="grid grid-cols-[60px_1fr] items-center gap-3 py-3 transition-colors hover:bg-ivory/60 md:grid-cols-[88px_160px_1fr_90px_110px_100px] md:gap-0 md:py-2.5 md:text-center"
            >
              <span className="relative mx-auto block size-[60px] overflow-hidden bg-ivory md:size-16">
                <Image src={p.thumbnail_url} alt="" fill sizes="64px" className="object-cover" />
              </span>
              <span className="hidden truncate px-2 text-[12px] font-semibold md:block">{p.brand.name}</span>
              <span className="min-w-0 md:px-4 md:text-left">
                <span className="block truncate text-[12px] text-warmgrey">
                  <b className="font-semibold text-ink md:hidden">{p.brand.name} · </b>
                  {p.name}
                </span>
                <span className="mt-0.5 line-clamp-1 text-[13px] text-ink">{r.body}</span>
                <span className="mt-1 flex items-center gap-2 text-[11px] text-warmgrey md:hidden">
                  <Stars n={r.rating} /> {r.author_masked} · {formatDate(r.created_at)}
                </span>
              </span>
              <span className="hidden text-[12px] text-charcoal md:block">{r.author_masked}</span>
              <span className="hidden text-[12px] text-warmgrey tabular-nums md:block">{formatDate(r.created_at)}</span>
              <span className="hidden justify-center md:flex"><Stars n={r.rating} /></span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex gap-px" aria-label={`별점 ${n}점`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={i < n ? "size-3 fill-ink text-ink" : "size-3 text-line-strong"} strokeWidth={1.2} />
      ))}
    </span>
  );
}
