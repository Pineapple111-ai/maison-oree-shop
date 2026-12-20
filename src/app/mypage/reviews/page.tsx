import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { getCustomer } from "@/lib/auth/customer";
import { getMyReviewPage } from "@/lib/reviews/my";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/ui/misc";
import { DeleteReviewButton } from "@/components/account/review-form";

export const metadata: Metadata = { title: "리뷰 관리" };

function Thumb({ src, alt }: { src: string; alt: string }) {
  return (
    <span className="relative block size-16 shrink-0 overflow-hidden bg-ivory">
      {src && <Image src={src} alt={alt} fill sizes="64px" className="object-cover" />}
    </span>
  );
}

export default async function ReviewsPage({ searchParams }: PageProps<"/mypage/reviews">) {
  const sp = await searchParams;
  const tab = sp.tab === "written" ? "written" : "writable";
  const user = await getCustomer();
  const { writable, written } = user ? await getMyReviewPage(user.id) : { writable: [], written: [] };
  const saved = sp.saved === "new" ? "후기를 등록했습니다. 감사합니다." : sp.saved === "edit" ? "후기를 고쳤습니다." : "";

  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">리뷰 관리</h1>
      <div className="grid grid-cols-2 border-b border-ink text-center text-sm">
        <Link href="/mypage/reviews" className={cn("pb-3", tab === "writable" ? "border-b-2 border-ink font-medium" : "text-warmgrey")}>작성 가능한 리뷰 ({writable.length})</Link>
        <Link href="/mypage/reviews?tab=written" className={cn("pb-3", tab === "written" ? "border-b-2 border-ink font-medium" : "text-warmgrey")}>작성한 리뷰 ({written.length})</Link>
      </div>
      {saved && <p role="status" className="mt-4 bg-ivory px-4 py-3 text-[13px]">{saved}</p>}

      {tab === "writable" ? (
        writable.length ? (
          <ul className="divide-y divide-line">
            {writable.map((it) => (
              <li key={it.productId} className="flex items-center gap-4 py-4">
                <Thumb src={it.thumbnail} alt={it.name} />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="text-xs text-warmgrey">{it.brand}</p>
                  <p className="truncate">{it.slug ? <Link href={`/products/${it.slug}`} className="hover:underline">{it.name}</Link> : it.name}</p>
                  <p className="mt-0.5 text-xs text-mute">{[it.option, `${formatDate(it.orderedAt)} 주문`].filter(Boolean).join(" · ")}</p>
                </div>
                <Link href={`/mypage/reviews/write?product=${encodeURIComponent(it.productId)}`} className="inline-flex h-9 shrink-0 items-center bg-ink px-3 text-[13px] text-white hover:bg-charcoal">리뷰 쓰기</Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="작성 가능한 리뷰가 없습니다." description="배송 완료된 상품에 리뷰를 작성할 수 있습니다." />
        )
      ) : written.length ? (
        <ul className="divide-y divide-line">
          {written.map((r) => (
            <li key={r.id} className="flex gap-4 py-5">
              <Thumb src={r.thumbnail} alt={r.name} />
              <div className="min-w-0 flex-1 text-sm">
                <p className="text-xs text-warmgrey">{r.brand}</p>
                <p className="truncate">{r.slug ? <Link href={`/products/${r.slug}`} className="hover:underline">{r.name}</Link> : r.name}</p>
                <div className="mt-1 flex items-center gap-2 text-xs text-warmgrey">
                  <span className="flex gap-0.5">{Array.from({ length: 5 }, (_, i) => <Star key={i} className={i < r.rating ? "size-3 fill-ink text-ink" : "size-3 text-line-strong"} />)}</span>
                  {formatDate(r.createdAt)}
                  {!r.visible && <span className="text-sale">· 운영자가 숨김 처리한 후기</span>}
                </div>
                <p className="mt-2 whitespace-pre-line leading-relaxed">{r.body}</p>
                <div className="mt-3 flex gap-3 text-[13px]">
                  <Link href={`/mypage/reviews/write?product=${encodeURIComponent(r.productId)}`} className="underline underline-offset-4">수정</Link>
                  <DeleteReviewButton id={r.id} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="작성한 리뷰가 없습니다." />
      )}
    </>
  );
}
