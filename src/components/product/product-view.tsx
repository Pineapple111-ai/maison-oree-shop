"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Minus, Plus, Share2, Star, Truck } from "lucide-react";
import type { ProductDetail } from "@/types/view";
import type { SiteSettings } from "@/types/models";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useCart, MAX_QTY } from "@/stores/cart";
import { useHistory } from "@/stores/history";
import { useUI } from "@/stores/ui";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Gallery } from "./gallery";
import { Price } from "./price";
import { WishButton } from "./wish-button";

export function ProductView({ product, shipping }: { product: ProductDetail; shipping: SiteSettings["shipping"] }) {
  const p = product;
  const colorOpt = p.options.find((o) => o.name === "color");
  const sizeOpt = p.options.find((o) => o.name === "size");
  const [color, setColor] = useState<string | null>(colorOpt?.values.length === 1 ? colorOpt.values[0].value : null);
  const [size, setSize] = useState<string | null>(sizeOpt?.values.length === 1 ? sizeOpt.values[0].value : null);
  const [qty, setQty] = useState(1);
  const [sheet, setSheet] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const add = useCart((s) => s.add);
  const toggleAll = useCart((s) => s.toggleAll);
  const addViewed = useHistory((s) => s.addViewed);
  const showToast = useUI((s) => s.showToast);

  useEffect(() => addViewed(p.id), [p.id, addViewed]);

  const galleryImages = useMemo(() => {
    const c = color ?? colorOpt?.values[0]?.value;
    const byColor = p.images.filter((i) => i.color_value === c);
    return byColor.length ? byColor : p.images;
  }, [color, colorOpt, p.images]);

  const stockOf = (c: string | null, s: string | null) =>
    p.variants.filter((v) => (!c || v.options.color === c) && (!s || v.options.size === s)).reduce((sum, v) => sum + v.stock, 0);
  const variant = p.variants.find((v) => v.options.color === color && v.options.size === size);
  const stock = variant?.stock ?? 0;

  const validate = () => {
    if (p.is_sold_out) return "품절된 상품입니다.";
    if (!color) return "색상을 선택해 주세요.";
    if (!size) return "사이즈를 선택해 주세요.";
    if (!variant || stock < 1) return "선택한 옵션은 품절입니다.";
    if (qty > stock) return `재고가 ${stock}개 남았습니다.`;
    return null;
  };

  const toLine = () => ({
    productId: p.id,
    variantId: variant!.id,
    slug: p.slug,
    brand: p.brand.name,
    name: p.name,
    thumbnail: galleryImages[0]?.url ?? p.thumbnail_url,
    color: color!,
    colorLabel: colorOpt?.values.find((v) => v.value === color)?.label ?? color!,
    size: size!,
    unitPrice: p.sale_price + variant!.price_delta,
    listPrice: p.list_price + variant!.price_delta,
    quantity: qty,
  });

  const onAddCart = () => {
    const err = validate();
    setError(err);
    if (err) return setSheet(true);
    add(toLine());
    setSheet(false);
    showToast("장바구니에 담았습니다.", { label: "장바구니 보기", href: "/cart" });
  };

  const onBuyNow = () => {
    const err = validate();
    setError(err);
    if (err) return setSheet(true);
    toggleAll(false); // 바로 구매: 이 상품만 선택된 상태로 주문서 이동
    add(toLine());
    router.push("/checkout");
  };

  const onShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: `${p.brand.name} ${p.name}`, url });
      else {
        await navigator.clipboard.writeText(url);
        showToast("상품 링크를 복사했습니다.");
      }
    } catch {
      /* 사용자가 공유 취소 */
    }
  };

  const options = (
    <div className="space-y-6">
      {colorOpt && (
        <fieldset>
          <legend className="mb-2.5 text-[13px]">
            <span className="font-medium">{colorOpt.label}</span>
            <span className="ml-2 text-warmgrey">{colorOpt.values.find((v) => v.value === color)?.label ?? "선택해 주세요"}</span>
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {colorOpt.values.map((v) => {
              const out = stockOf(v.value, null) === 0;
              return (
                <button
                  key={v.value}
                  onClick={() => { setColor(v.value); setError(null); if (size && stockOf(v.value, size) === 0) setSize(null); }}
                  aria-pressed={color === v.value}
                  aria-label={`${v.label}${out ? " (품절)" : ""}`}
                  title={v.label}
                  className={cn("relative size-9 rounded-full border", color === v.value ? "border-ink ring-1 ring-ink ring-offset-2" : "border-black/10", out && "opacity-40")}
                  style={{ backgroundColor: v.swatch }}
                >
                  {out && <span className="absolute inset-0 m-auto h-px w-full rotate-45 bg-warmgrey" />}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
      {sizeOpt && (
        <fieldset>
          <div className="mb-2.5 flex items-center justify-between">
            <legend className="text-[13px] font-medium">{sizeOpt.label}</legend>
            <a href="#size-guide" onClick={() => setSheet(false)} className="text-xs text-warmgrey underline underline-offset-2">사이즈 안내</a>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {sizeOpt.values.map((v) => {
              const s = stockOf(color, v.value);
              const out = s === 0;
              return (
                <button
                  key={v.value}
                  disabled={out}
                  onClick={() => { setSize(v.value); setError(null); setQty((q) => Math.min(q, Math.max(1, s))); }}
                  aria-pressed={size === v.value}
                  className={cn("relative h-11 border text-[13px]", size === v.value ? "border-ink bg-ink text-white" : "border-line hover:border-ink", out && "text-mute line-through hover:border-line")}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium">수량</span>
        <div className="flex h-10 items-center border border-line">
          <button onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="수량 감소" className="inline-flex size-10 items-center justify-center"><Minus className="size-3.5" /></button>
          <span className="w-10 text-center text-sm tabular-nums" aria-live="polite">{qty}</span>
          <button onClick={() => setQty((q) => Math.min(Math.min(MAX_QTY, stock || MAX_QTY), q + 1))} aria-label="수량 증가" className="inline-flex size-10 items-center justify-center"><Plus className="size-3.5" /></button>
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-line pt-4">
        <span className="text-[13px] text-charcoal">
          {variant ? (stock === 0 ? "품절" : stock <= 3 ? <span className="text-sale">품절 임박 · {stock}개 남음</span> : "구매 가능") : p.is_sold_out ? "품절" : "옵션을 선택해 주세요"}
        </span>
        <span className="text-lg font-semibold">{formatPrice((p.sale_price + (variant?.price_delta ?? 0)) * qty)}</span>
      </div>
      {error && <p role="alert" className="text-[13px] text-sale">{error}</p>}
    </div>
  );

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(360px,1fr)] lg:gap-12 xl:gap-20">
      <Gallery key={color ?? "default"} images={galleryImages} name={p.name} />

      <div className="pt-5 lg:pt-0">
        <div className="lg:sticky lg:top-36">
          <Link href={`/brands/${p.brand.slug}`} className="text-[13px] font-semibold tracking-[0.08em] hover:underline">{p.brand.name}</Link>
          <h1 className="mt-1.5 text-xl leading-snug font-medium md:text-2xl">{p.name}</h1>
          <p className="mt-1 text-[13px] text-warmgrey">{p.name_en}</p>
          <div className="mt-2 flex items-center gap-3 text-xs text-warmgrey">
            <span>상품코드 {p.code}</span>
            {p.review_count > 0 && (
              <a href="#reviews" className="inline-flex items-center gap-1 hover:text-ink">
                <Star className="size-3 fill-ink text-ink" /> {p.rating_avg.toFixed(1)} ({p.review_count.toLocaleString()})
              </a>
            )}
          </div>
          <Price list={p.list_price} sale={p.sale_price} rate={p.discount_rate} size="lg" className="mt-5" />

          <div className="mt-6 flex items-start gap-2 border-y border-line py-4 text-[13px] text-charcoal">
            <Truck className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
            <p>
              {formatPrice(shipping.free_threshold)} 이상 무료배송 (미만 {formatPrice(shipping.base_fee)})
              <br />
              <span className="text-warmgrey">{shipping.carrier} · {shipping.lead_time}</span>
            </p>
          </div>

          <div className="mt-6 hidden lg:block">{options}</div>

          <div className="mt-6 hidden gap-2 lg:grid lg:grid-cols-2">
            <Button size="lg" variant="outline" onClick={onAddCart} disabled={p.is_sold_out}>장바구니 담기</Button>
            <Button size="lg" onClick={onBuyNow} disabled={p.is_sold_out}>{p.is_sold_out ? "품절" : "바로 구매"}</Button>
          </div>
          <div className="mt-3 flex items-center gap-1 text-[13px] text-charcoal">
            <WishButton productId={p.id} withLabel className="h-10 px-2" />
            <button onClick={onShare} className="inline-flex h-10 items-center gap-1.5 px-2"><Share2 className="size-4" strokeWidth={1.5} /> 공유</button>
            <a href="#qna" className="inline-flex h-10 items-center px-2">상품 문의</a>
          </div>
        </div>
      </div>

      {/* 모바일 하단 고정 구매 바 */}
      <div className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white lg:hidden">
        <div className="flex gap-2 p-2.5">
          <WishButton productId={p.id} className="size-12 shrink-0 border border-line" />
          <Button size="lg" variant="outline" className="h-12 flex-1" onClick={() => setSheet(true)} disabled={p.is_sold_out}>장바구니</Button>
          <Button size="lg" className="h-12 flex-1" onClick={() => setSheet(true)} disabled={p.is_sold_out}>{p.is_sold_out ? "품절" : "구매하기"}</Button>
        </div>
      </div>
      <Sheet open={sheet} onOpenChange={setSheet}>
        <SheetContent side="bottom" title="옵션 선택" className="lg:hidden">
          <div className="overflow-y-auto px-5 pt-12 pb-4">{options}</div>
          <div className="pb-safe grid grid-cols-2 gap-2 border-t border-line p-3">
            <Button size="lg" variant="outline" className="h-12" onClick={onAddCart}>장바구니 담기</Button>
            <Button size="lg" className="h-12" onClick={onBuyNow}>바로 구매</Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
