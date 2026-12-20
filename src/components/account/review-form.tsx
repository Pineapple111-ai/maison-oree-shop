"use client";

import { useActionState, useState, useTransition } from "react";
import { Star } from "lucide-react";
import { deleteMyReviewAction, saveReviewAction } from "@/app/mypage/reviews/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const LABELS = ["", "별로예요", "그저 그래요", "괜찮아요", "좋아요", "최고예요"];

export function ReviewForm({ productId, initial }: { productId: string; initial: { rating: number; body: string } | null }) {
  const [r, action, pending] = useActionState(saveReviewAction, null);
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [hover, setHover] = useState(0);
  const [body, setBody] = useState(initial?.body ?? "");
  const shown = hover || rating;
  return (
    <form action={action} className="max-w-xl space-y-5">
      <input type="hidden" name="product_id" value={productId} />
      <input type="hidden" name="rating" value={rating || ""} />
      <div>
        <p className="label mb-2">별점</p>
        <div className="flex items-center gap-3">
          <div className="flex" role="radiogroup" aria-label="별점" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n}점`}
                onClick={() => setRating(n)}
                onMouseEnter={() => setHover(n)}
                className="p-1"
              >
                <Star className={cn("size-7", n <= shown ? "fill-ink text-ink" : "text-line-strong")} />
              </button>
            ))}
          </div>
          <span className="text-[13px] text-warmgrey">{LABELS[shown]}</span>
        </div>
      </div>
      <label className="block space-y-1.5">
        <span className="label">후기</span>
        <Textarea name="body" value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} rows={7} placeholder="상품을 받아 보신 느낌을 10자 이상 적어 주세요." />
        <span className="block text-right text-xs text-mute">{body.trim().length.toLocaleString()} / 2,000</span>
      </label>
      <p className="text-xs leading-relaxed text-warmgrey">작성자 이름은 가운데를 가려서 보여 드립니다 (예: 김*지). 상품과 관계없는 내용이나 욕설이 담긴 후기는 운영자가 숨길 수 있습니다.</p>
      {r && !r.ok && <p role="alert" className="text-[13px] text-sale">{r.message}</p>}
      <Button type="submit" block disabled={pending || !rating || body.trim().length < 10}>{pending ? "저장 중…" : initial ? "수정하기" : "등록하기"}</Button>
    </form>
  );
}

export function DeleteReviewButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => window.confirm("후기를 삭제할까요?") && start(() => deleteMyReviewAction(id))}
      className="text-warmgrey underline underline-offset-4 hover:text-ink disabled:opacity-50"
    >
      {pending ? "삭제 중…" : "삭제"}
    </button>
  );
}
