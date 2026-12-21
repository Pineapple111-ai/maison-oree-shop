"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import type { ProductOption, SiteSettings } from "@/types/models";
import { useCart, MAX_QTY, type CartLine } from "@/stores/cart";
import { useHydrated } from "@/hooks/use-hydrated";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Modal } from "@/components/ui/sheet";
import { EmptyState, Skeleton } from "@/components/ui/misc";
import { calcShippingFee, DEFAULT_COLOR, formatPrice, optionText } from "@/lib/format";
import { cn } from "@/lib/utils";

export function useCartTotals(lines: CartLine[], shipping: SiteSettings["shipping"]) {
  const selected = lines.filter((l) => l.selected);
  const listAmount = selected.reduce((s, l) => s + l.listPrice * l.quantity, 0);
  const itemsAmount = selected.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
  const shippingFee = calcShippingFee(itemsAmount, shipping);
  return { selected, listAmount, itemsAmount, productDiscount: listAmount - itemsAmount, shippingFee, total: itemsAmount + shippingFee };
}

export function Summary({ t, shipping, couponDiscount = 0 }: { t: ReturnType<typeof useCartTotals>; shipping: SiteSettings["shipping"]; couponDiscount?: number }) {
  const shippingFee = calcShippingFee(t.itemsAmount - couponDiscount, shipping);
  return (
    <dl className="space-y-3 text-sm">
      <div className="flex justify-between"><dt className="text-charcoal">상품 금액</dt><dd>{formatPrice(t.listAmount)}</dd></div>
      <div className="flex justify-between"><dt className="text-charcoal">상품 할인</dt><dd className="text-sale">{t.productDiscount ? `-${formatPrice(t.productDiscount)}` : "0원"}</dd></div>
      {couponDiscount > 0 && <div className="flex justify-between"><dt className="text-charcoal">쿠폰 할인</dt><dd className="text-sale">-{formatPrice(couponDiscount)}</dd></div>}
      <div className="flex justify-between"><dt className="text-charcoal">배송비</dt><dd>{shippingFee ? formatPrice(shippingFee) : "무료"}</dd></div>
      {t.itemsAmount > 0 && shippingFee > 0 && (
        <p className="text-xs text-champagne-deep">{formatPrice(shipping.free_threshold - (t.itemsAmount - couponDiscount))} 더 담으면 무료배송</p>
      )}
      <div className="flex items-baseline justify-between border-t border-ink pt-4">
        <dt className="font-semibold">결제 예정 금액</dt>
        <dd className="text-xl font-semibold">{formatPrice(t.itemsAmount - couponDiscount + shippingFee)}</dd>
      </div>
    </dl>
  );
}

function OptionEditor({ line, onClose }: { line: CartLine; onClose: () => void }) {
  const changeOption = useCart((s) => s.changeOption);
  const [data, setData] = useState<{ options: ProductOption[]; variants: { id: string; options: Record<string, string>; stock: number }[] } | null>(null);
  const [color, setColor] = useState(line.color);
  const [size, setSize] = useState(line.size);
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`/api/products/${line.slug}/options`, { signal: ctrl.signal }).then((r) => r.json()).then(setData).catch(() => {});
    return () => ctrl.abort();
  }, [line.slug]);
  const colorOpt = data?.options.find((o) => o.name === "color");
  const sizeOpt = data?.options.find((o) => o.name === "size");
  const variant = data?.variants.find((v) => v.options.color === color && v.options.size === size);
  return (
    <div className="space-y-5">
      {!data ? (
        <Skeleton className="h-32" />
      ) : (
        <>
          <div>
            <p className="label mb-2">색상</p>
            <div className="flex flex-wrap gap-2">
              {colorOpt?.values.map((v) => (
                <button key={v.value} onClick={() => setColor(v.value)} className={cn("h-9 border px-3 text-[13px]", color === v.value ? "border-ink bg-ink text-white" : "border-line")}>{v.label}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="label mb-2">사이즈</p>
            <div className="flex flex-wrap gap-2">
              {sizeOpt?.values.map((v) => {
                const st = data.variants.find((x) => x.options.color === color && x.options.size === v.value)?.stock ?? 0;
                return (
                  <button key={v.value} disabled={!st} onClick={() => setSize(v.value)} className={cn("h-9 min-w-12 border px-3 text-[13px]", size === v.value ? "border-ink bg-ink text-white" : "border-line", !st && "text-mute line-through")}>{v.label}</button>
                );
              })}
            </div>
          </div>
          <Button
            block
            disabled={!variant || variant.stock < 1}
            onClick={() => {
              if (!variant) return;
              changeOption(line.key, { variantId: variant.id, color, colorLabel: colorOpt?.values.find((v) => v.value === color)?.label ?? color, size });
              onClose();
            }}
          >
            {variant && variant.stock < 1 ? "품절된 옵션입니다" : "변경하기"}
          </Button>
        </>
      )}
    </div>
  );
}

export function CartView({ shipping }: { shipping: SiteSettings["shipping"] }) {
  const hydrated = useHydrated();
  const { lines, toggle, toggleAll, remove, setQuantity } = useCart();
  const [editing, setEditing] = useState<CartLine | null>(null);
  const router = useRouter();
  const t = useCartTotals(lines, shipping);

  if (!hydrated) return <div className="container-x py-10"><Skeleton className="h-64" /></div>;
  if (!lines.length)
    return <EmptyState title="장바구니가 비어 있습니다." description="마음에 드는 상품을 담아보세요." action={<Button asChild variant="outline"><Link href="/collections/new">신상품 보러가기</Link></Button>} />;

  const allSelected = lines.every((l) => l.selected);

  return (
    <div className="container-x pb-32 lg:grid lg:grid-cols-[1fr_380px] lg:gap-12 lg:pb-10">
      <div>
        <div className="flex h-12 items-center justify-between border-b border-ink">
          <Checkbox checked={allSelected} onChange={(e) => toggleAll(e.target.checked)} label={<span className="text-[13px]">전체 선택 ({t.selected.length}/{lines.length})</span>} />
          <button onClick={() => remove(t.selected.map((l) => l.key))} disabled={!t.selected.length} className="text-[13px] text-charcoal underline disabled:opacity-40">선택 삭제</button>
        </div>
        <ul className="divide-y divide-line">
          {lines.map((l) => (
            <li key={l.key} className="flex gap-3 py-5 md:gap-5">
              <Checkbox checked={l.selected} onChange={() => toggle(l.key)} aria-label={`${l.name} 선택`} className="self-start pt-0.5" />
              <Link href={`/products/${l.slug}`} className="relative aspect-[4/5] w-20 shrink-0 bg-ivory md:w-24">
                <Image src={l.thumbnail} alt="" fill sizes="96px" className="object-cover" />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-2">
                  <Link href={`/products/${l.slug}`} className="min-w-0">
                    <p className="text-[12px] font-semibold">{l.brand}</p>
                    <p className="truncate text-sm">{l.name}</p>
                  </Link>
                  <button onClick={() => remove([l.key])} aria-label="삭제" className="-mt-1 -mr-1 inline-flex size-8 shrink-0 items-center justify-center text-warmgrey"><X className="size-4" /></button>
                </div>
                <p className="mt-1 text-xs text-warmgrey">{optionText(l.color, l.colorLabel, l.size)}</p>
                {!(l.color === DEFAULT_COLOR && l.size === "FREE") && <button onClick={() => setEditing(l)} className="mt-1 text-xs underline underline-offset-2">옵션 변경</button>}
                <div className="mt-3 flex items-end justify-between">
                  <div className="flex h-8 items-center border border-line">
                    <button onClick={() => setQuantity(l.key, l.quantity - 1)} disabled={l.quantity <= 1} aria-label="수량 감소" className="inline-flex size-8 items-center justify-center"><Minus className="size-3" /></button>
                    <span className="w-8 text-center text-[13px] tabular-nums">{l.quantity}</span>
                    <button onClick={() => setQuantity(l.key, l.quantity + 1)} disabled={l.quantity >= MAX_QTY} aria-label="수량 증가" className="inline-flex size-8 items-center justify-center"><Plus className="size-3" /></button>
                  </div>
                  <div className="text-right">
                    {l.listPrice > l.unitPrice && <del className="block text-[11px] text-mute">{formatPrice(l.listPrice * l.quantity)}</del>}
                    <span className="text-sm font-semibold">{formatPrice(l.unitPrice * l.quantity)}</span>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <aside className="mt-8 lg:mt-0">
        <div className="bg-ivory p-6 lg:sticky lg:top-36">
          <h2 className="mb-5 text-base font-semibold">주문 정보</h2>
          <Summary t={t} shipping={shipping} />
          <Button size="lg" block className="mt-6 hidden lg:flex" disabled={!t.selected.length} onClick={() => router.push("/checkout")}>
            선택 상품 주문하기 ({t.selected.length})
          </Button>
          <Button size="lg" variant="outline" block className="mt-2 hidden lg:flex" onClick={() => { toggleAll(true); router.push("/checkout"); }}>
            전체 상품 주문하기
          </Button>
        </div>
      </aside>

      <div className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white p-2.5 lg:hidden">
        <Button size="lg" block className="h-12" disabled={!t.selected.length} onClick={() => router.push("/checkout")}>
          {formatPrice(t.total)} 주문하기 ({t.selected.length})
        </Button>
      </div>

      <Modal open={!!editing} onOpenChange={(o) => !o && setEditing(null)} title="옵션 변경">
        {editing && <OptionEditor key={editing.key} line={editing} onClose={() => setEditing(null)} />}
      </Modal>
    </div>
  );
}
