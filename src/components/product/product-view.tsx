"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Minus, Plus, Share2, Star, Truck, X } from "lucide-react";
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
  const singleColor = colorOpt?.values.length === 1 ? colorOpt.values[0].value : null;
  const singleSize = sizeOpt?.values.length === 1 ? sizeOpt.values[0].value : null;
  const [color, setColor] = useState<string | null>(singleColor);
  const [sheet, setSheet] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const add = useCart((s) => s.add);
  const toggleAll = useCart((s) => s.toggleAll);
  const addViewed = useHistory((s) => s.addViewed);
  const showToast = useUI((s) => s.showToast);

  /** 선택한 옵션 목록 (색상·사이즈 조합별 수량) */
  type Selection = { variantId: string; color: string; size: string; qty: number };
  const initial: Selection[] = (() => {
    if (!singleColor || !singleSize) return [];
    const v = p.variants.find((x) => x.options.color === singleColor && x.options.size === singleSize);
    return v && v.stock > 0 ? [{ variantId: v.id, color: singleColor, size: singleSize, qty: 1 }] : [];
  })();
  const [selections, setSelections] = useState<Selection[]>(initial);

  useEffect(() => addViewed(p.id), [p.id, addViewed]);

  const galleryImages = useMemo(() => {
    const c = color ?? colorOpt?.values[0]?.value;
    const byColor = p.images.filter((i) => i.color_value === c);
    return byColor.length ? byColor : p.images;
  }, [color, colorOpt, p.images]);

  const stockOf = (c: string | null, s: string | null) =>
    p.variants.filter((v) => (!c || v.options.color === c) && (!s || v.options.size === s)).reduce((sum, v) => sum + v.stock, 0);
  const variantOf = (c: string, s: string) => p.variants.find((v) => v.options.color === c && v.options.size === s);
  const colorLabel = (c: string) => colorOpt?.values.find((v) => v.value === c)?.label ?? c;
  const unitPrice = (variantId: string) => p.sale_price + (p.variants.find((v) => v.id === variantId)?.price_delta ?? 0);

  const addSelection = (c: string, s: string) => {
    const v = variantOf(c, s);
    if (!v || v.stock < 1) return setError("선택한 옵션은 품절입니다.");
    setError(null);
    if (selections.some((x) => x.variantId === v.id)) return showToast("이미 선택한 옵션입니다. 수량을 조절해 주세요.");
    setSelections((list) => [...list, { variantId: v.id, color: c, size: s, qty: 1 }]);
  };

  const pickColor = (c: string) => {
    setColor(c);
    setError(null);
    if (singleSize) addSelection(c, singleSize);
  };
  const pickSize = (s: string) => {
    if (!color) return setError("색상을 먼저 선택해 주세요.");
    addSelection(color, s);
  };
  const setQty = (variantId: string, qty: number) =>
    setSelections((list) =>
      list.map((x) => {
        if (x.variantId !== variantId) return x;
        const stock = p.variants.find((v) => v.id === variantId)?.stock ?? 0;
        return { ...x, qty: Math.max(1, Math.min(qty, MAX_QTY, stock)) };
      }),
    );
  const removeSel = (variantId: string) => setSelections((list) => list.filter((x) => x.variantId !== variantId));

  const totalQty = selections.reduce((n, x) => n + x.qty, 0);
  const totalPrice = selections.reduce((n, x) => n + unitPrice(x.variantId) * x.qty, 0);

  const validate = () => {
    if (p.is_sold_out) return "품절된 상품입니다.";
    if (!selections.length) return colorOpt && !color ? "색상과 사이즈를 선택해 주세요." : "사이즈를 선택해 주세요.";
    return null;
  };

  const pushToCart = () => {
    for (const x of selections) {
      add({
        productId: p.id,
        variantId: x.variantId,
        slug: p.slug,
        brand: p.brand.name,
        name: p.name,
        thumbnail: p.images.find((i) => i.color_value === x.color)?.url ?? p.thumbnail_url,
        color: x.color,
        colorLabel: colorLabel(x.color),
        size: x.size,
        unitPrice: unitPrice(x.variantId),
        listPrice: p.list_price + (unitPrice(x.variantId) - p.sale_price),
        quantity: x.qty,
      });
    }
  };

  const onAddCart = () => {
    const err = validate();
    setError(err);
    if (err) return setSheet(true);
    pushToCart();
    setSelections(initial);
    setSheet(false);
    showToast(`장바구니에 ${selections.length}개 옵션을 담았습니다.`, { label: "장바구니 보기", href: "/cart" });
  };

  const onBuyNow = () => {
    const err = validate();
    setError(err);
    if (err) return setSheet(true);
    toggleAll(false); // 바로 구매: 선택한 옵션만 주문서로
    pushToCart();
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
      {colorOpt && !singleColor && (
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
                  onClick={() => pickColor(v.value)}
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
      {sizeOpt && !singleSize && (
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
                  onClick={() => pickSize(v.value)}
                  className={cn("relative h-11 border text-[13px]", "border-line hover:border-ink", out && "text-mute line-through hover:border-line")}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
      {!color && colorOpt && !singleColor && !p.is_sold_out && <p className="text-xs text-warmgrey">색상을 고른 뒤 사이즈를 누르면 아래에 추가됩니다. 여러 색상·사이즈를 함께 담을 수 있습니다.</p>}
      {selections.length > 0 && (
        <ul className="space-y-2" aria-label="선택한 옵션">
          {selections.map((x) => {
            const stock = p.variants.find((v) => v.id === x.variantId)?.stock ?? 0;
            return (
              <li key={x.variantId} className="bg-ivory p-3.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13px]">{[singleColor ? null : colorLabel(x.color), singleSize ? null : x.size].filter(Boolean).join(" / ") || p.name}{stock <= 3 && <span className="ml-2 text-xs text-sale">{stock}개 남음</span>}</p>
                  <button onClick={() => removeSel(x.variantId)} aria-label="옵션 삭제" className="-mt-1 -mr-1 inline-flex size-7 items-center justify-center text-warmgrey"><X className="size-4" /></button>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex h-8 items-center border border-line bg-white">
                    <button onClick={() => setQty(x.variantId, x.qty - 1)} disabled={x.qty <= 1} aria-label="수량 감소" className="inline-flex size-8 items-center justify-center"><Minus className="size-3" /></button>
                    <span className="w-8 text-center text-[13px] tabular-nums">{x.qty}</span>
                    <button onClick={() => setQty(x.variantId, x.qty + 1)} disabled={x.qty >= Math.min(MAX_QTY, stock)} aria-label="수량 증가" className="inline-flex size-8 items-center justify-center"><Plus className="size-3" /></button>
                  </div>
                  <span className="text-sm font-semibold">{formatPrice(unitPrice(x.variantId) * x.qty)}</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <div className="flex items-center justify-between border-t border-line pt-4">
        <span className="text-[13px] text-charcoal">{p.is_sold_out ? "품절" : `총 상품금액 (${totalQty}개)`}</span>
        <span className="text-lg font-semibold">{formatPrice(totalPrice)}</span>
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
