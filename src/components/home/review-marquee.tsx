import Image from "next/image";
import Link from "next/link";
import type { Review } from "@/types/models";
import type { ProductSummary } from "@/types/view";
import { formatDate } from "@/lib/format";
import { Stars } from "./review-board";

/** 메인 리뷰 — 카드가 옆으로 계속 흘러가는 띠 (마우스를 올리면 멈춤) */
export function ReviewMarquee({ rows }: { rows: { review: Review; product: ProductSummary }[] }) {
  // 화면을 채울 만큼 반복한 뒤 같은 목록을 한 번 더 붙여 끊김 없이 이어지게 함
  const base = rows.length < 6 ? [...rows, ...rows, ...rows] : rows;
  const loop = [...base, ...base];
  return (
    <div className="group relative overflow-hidden">
      <ul
        className="flex w-max animate-[review-marquee_var(--dur)_linear_infinite] gap-3 group-hover:[animation-play-state:paused] motion-reduce:animate-none md:gap-4"
        style={{ ["--dur" as string]: `${base.length * 5}s` }}
      >
        {loop.map(({ review: r, product: p }, i) => (
          <li key={`${r.id}-${i}`} aria-hidden={i >= base.length} className="w-[240px] shrink-0 md:w-[280px]">
            <Link href={`/products/${p.slug}#reviews`} tabIndex={i >= base.length ? -1 : undefined} className="block border border-line bg-white transition-colors hover:border-ink">
              <span className="relative block aspect-[4/3] bg-ivory">
                <Image src={p.thumbnail_url} alt="" fill sizes="280px" className="object-cover" />
              </span>
              <span className="block p-4">
                <span className="flex items-center justify-between gap-2">
                  <Stars n={r.rating} />
                  <span className="text-[11px] text-warmgrey">{r.author_masked}</span>
                </span>
                <span className="mt-2.5 line-clamp-2 h-[38px] text-[13px] leading-[19px] text-ink">{r.body}</span>
                <span className="mt-3 block truncate border-t border-line pt-3 text-[11px] text-warmgrey">
                  <b className="font-semibold text-ink">{p.brand.name}</b> · {p.name}
                </span>
                <span className="mt-0.5 block text-[11px] text-mute tabular-nums">{formatDate(r.created_at)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-white md:w-16" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white md:w-16" />
    </div>
  );
}
