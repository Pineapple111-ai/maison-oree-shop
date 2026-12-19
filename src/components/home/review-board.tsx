import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import type { Review } from "@/types/models";
import type { ProductSummary } from "@/types/view";
import { formatDate } from "@/lib/format";

/** 메인 리뷰 게시판 — 모바일 1열, PC 2열 목록 */
export function ReviewBoard({ rows }: { rows: { review: Review; product: ProductSummary }[] }) {
  return (
    <ul className="grid border-t border-line md:grid-cols-2 md:gap-x-10">
      {rows.map(({ review: r, product: p }) => (
        <li key={r.id} className="border-b border-line">
          <Link href={`/products/${p.slug}#reviews`} className="grid grid-cols-[64px_1fr] items-center gap-3.5 py-3.5 transition-colors hover:bg-ivory/60 md:grid-cols-[76px_1fr] md:gap-4">
            <span className="relative block aspect-square overflow-hidden bg-ivory">
              <Image src={p.thumbnail_url} alt="" fill sizes="76px" className="object-cover" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[12px] text-warmgrey"><b className="font-semibold text-ink">{p.brand.name}</b> · {p.name}</span>
              <span className="mt-1 line-clamp-1 text-[13px] text-ink md:text-sm">{r.body}</span>
              <span className="mt-1.5 flex items-center gap-2 text-[11px] text-warmgrey">
                <Stars n={r.rating} /> {r.author_masked} · {formatDate(r.created_at)}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex gap-px" aria-label={`별점 ${n}점`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={i < n ? "size-3 fill-ink text-ink" : "size-3 text-line-strong"} strokeWidth={1.2} />
      ))}
    </span>
  );
}
