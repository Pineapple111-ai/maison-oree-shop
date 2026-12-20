import Image from "next/image";
import Link from "next/link";
import type { ProductSummary } from "@/types/view";
import { cn } from "@/lib/utils";
import { Price } from "./price";
import { WishButton } from "./wish-button";

const BADGE_STYLE: Record<string, string> = {
  SAMPLE: "bg-white text-warmgrey ring-1 ring-inset ring-line",
  NEW: "bg-white text-ink ring-1 ring-inset ring-ink",
  BEST: "bg-ink text-white",
  SALE: "bg-sale text-white",
  "SOLD OUT": "bg-warmgrey text-white",
};

export function ProductCard({ product, priority, className }: { product: ProductSummary; priority?: boolean; className?: string }) {
  const p = product;
  return (
    <article className={cn("group relative", className)}>
      <Link href={`/products/${p.slug}`} className="block" aria-label={`${p.brand.name} ${p.name}`}>
        <div className="relative aspect-[4/5] overflow-hidden bg-ivory">
          <Image
            src={p.thumbnail_url}
            alt={`${p.brand.name} ${p.name}`}
            fill
            priority={priority}
            sizes="(min-width:1600px) 20vw, (min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw"
            className={cn("object-cover transition-opacity duration-300", p.hover_image_url && "md:group-hover:opacity-0", p.is_sold_out && "opacity-60")}
          />
          {p.hover_image_url && (
            <Image src={p.hover_image_url} alt="" fill aria-hidden sizes="(min-width:1024px) 25vw, 33vw" className="hidden object-cover opacity-0 transition-opacity duration-300 md:block md:group-hover:opacity-100" />
          )}
          {p.badges.length > 0 && (
            <div className="absolute top-2 left-2 flex flex-wrap gap-1">
              {p.badges.map((b) => (
                <span key={b} className={cn("px-1.5 py-[3px] text-[9px] leading-none font-semibold tracking-[0.08em] md:text-[10px]", BADGE_STYLE[b])}>{b}</span>
              ))}
            </div>
          )}
        </div>
        <div className="pt-3">
          <p className="truncate text-[12px] font-semibold tracking-wide md:text-[13px]">{p.brand.name}</p>
          <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-charcoal md:text-[13px]">{p.name}</p>
          <Price list={p.list_price} sale={p.sale_price} rate={p.discount_rate} className="mt-1.5" />
          {p.colors.length > 1 && (
            <ul className="mt-2 flex gap-1" aria-label="색상">
              {p.colors.slice(0, 5).map((c) => (
                <li key={c.value} title={c.label} className="size-2.5 border border-black/10" style={{ backgroundColor: c.swatch }} />
              ))}
              {p.colors.length > 5 && <li className="text-[10px] leading-none text-warmgrey">+{p.colors.length - 5}</li>}
            </ul>
          )}
        </div>
      </Link>
      <WishButton productId={p.id} className="absolute top-1 right-1 size-9" />
    </article>
  );
}
