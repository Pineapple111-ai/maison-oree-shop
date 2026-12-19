import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export function Price({ list, sale, rate, size = "sm", className }: { list: number; sale: number; rate: number; size?: "sm" | "lg"; className?: string }) {
  const lg = size === "lg";
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-1.5", className)}>
      {rate > 0 && <span className={cn("font-semibold text-sale", lg ? "text-xl" : "text-[13px]")}>{rate}%</span>}
      <span className={cn("font-semibold", lg ? "text-xl" : "text-[13px] md:text-sm")}>{formatPrice(sale)}</span>
      {rate > 0 && <del className={cn("text-mute", lg ? "text-sm" : "text-[11px] md:text-xs")}>{formatPrice(list)}</del>}
    </div>
  );
}
