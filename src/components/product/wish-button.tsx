"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "@/stores/wishlist";
import { useUI } from "@/stores/ui";
import { useHydrated } from "@/hooks/use-hydrated";
import { cn } from "@/lib/utils";

export function WishButton({ productId, className, withLabel }: { productId: string; className?: string; withLabel?: boolean }) {
  const hydrated = useHydrated();
  const active = useWishlist((s) => s.ids.includes(productId));
  const toggle = useWishlist((s) => s.toggle);
  const showToast = useUI((s) => s.showToast);
  const on = hydrated && active;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? "찜 해제" : "찜하기"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const added = toggle(productId);
        showToast(added ? "찜 목록에 담았습니다." : "찜 목록에서 삭제했습니다.", added ? { label: "찜 목록 보기", href: "/wishlist" } : undefined);
      }}
      className={cn("inline-flex items-center justify-center gap-1.5", className)}
    >
      <Heart className={cn("size-[18px] transition-colors", on ? "fill-ink text-ink" : "text-ink")} strokeWidth={1.4} />
      {withLabel && <span className="text-sm">찜</span>}
    </button>
  );
}
