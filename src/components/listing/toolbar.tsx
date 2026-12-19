"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";
import type { ProductFacets } from "@/types/view";
import { SORT_OPTIONS } from "@/lib/constants";
import { countActiveFilters } from "@/lib/listing/params";
import { formatPrice } from "@/lib/format";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { FilterPanel, type FilterConfig } from "./filter-panel";
import { useListing } from "./listing-context";

export function SortSelect() {
  const { params, update } = useListing();
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">정렬</span>
      <select
        value={params.get("sort") ?? "recommended"}
        onChange={(e) => update({ sort: e.target.value === "recommended" ? null : e.target.value })}
        className="h-9 appearance-none bg-transparent pr-6 text-[13px] outline-none"
      >
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-0 text-[10px]">▾</span>
    </label>
  );
}

/** 선택된 필터 칩 */
export function ActiveFilters({ facets, locked }: { facets: ProductFacets; locked: string[] }) {
  const { params, toggleValue, update, clear } = useListing();
  const chips: { label: string; onRemove: () => void }[] = [];
  const labelOf = (list: { value: string; label: string }[], v: string) => list.find((x) => x.value === v)?.label ?? v;
  const multi: [string, { value: string; label: string }[]][] = [
    ["gender", facets.gender], ["group", facets.group], ["brand", facets.brand], ["color", facets.color], ["size", facets.size], ["material", facets.material],
  ];
  for (const [k, list] of multi) {
    if (locked.includes(k)) continue;
    for (const v of (params.get(k) ?? "").split(",").filter(Boolean)) chips.push({ label: labelOf(list, v), onRemove: () => toggleValue(k, v) });
  }
  const cat = params.get("cat");
  if (cat && !locked.includes("cat")) chips.push({ label: cat.split("/").pop() ?? cat, onRemove: () => update({ cat: null }) });
  const pmin = params.get("price_min"), pmax = params.get("price_max");
  if (pmin || pmax) chips.push({ label: `${pmin ? formatPrice(Number(pmin)) : ""} ~ ${pmax ? formatPrice(Number(pmax)) : ""}`, onRemove: () => update({ price_min: null, price_max: null }) });
  if (params.get("instock") === "1") chips.push({ label: "품절 제외", onRemove: () => update({ instock: null }) });
  if (params.get("sale") === "1" && !locked.includes("sale")) chips.push({ label: "할인 상품", onRemove: () => update({ sale: null }) });
  if (!chips.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5 py-3">
      {chips.map((c, i) => (
        <button key={i} onClick={c.onRemove} className="inline-flex h-8 items-center gap-1 border border-line bg-ivory px-2.5 text-[12px]">
          {c.label} <X className="size-3" />
        </button>
      ))}
      <button
        onClick={() => clear(["gender", "group", "brand", "color", "size", "material", "cat", "price_min", "price_max", "instock", "sale"].filter((k) => !locked.includes(k)))}
        className="ml-1 text-[12px] text-warmgrey underline"
      >
        전체 해제
      </button>
    </div>
  );
}

export function ListingToolbar({ total, facets, config }: { total: number; facets: ProductFacets; config: FilterConfig }) {
  const { params, pending } = useListing();
  const [open, setOpen] = useState(false);
  const active = countActiveFilters(params, config.locked);
  return (
    <>
      <div className="sticky top-14 z-20 -mx-4 flex h-12 items-center justify-between border-b border-line bg-white px-4 md:mx-0 md:px-0 lg:static lg:border-b-0">
        <button onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 text-[13px] font-medium lg:hidden">
          <SlidersHorizontal className="size-4" strokeWidth={1.5} /> 필터{active > 0 && <span className="text-champagne">{active}</span>}
        </button>
        <p className="hidden text-[13px] text-charcoal lg:block">총 <strong className="text-ink">{total.toLocaleString()}</strong>개 상품</p>
        <SortSelect />
      </div>
      <p className="pt-3 text-[12px] text-warmgrey lg:hidden">총 {total.toLocaleString()}개 상품</p>
      <ActiveFilters facets={facets} locked={config.locked} />

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" title="상품 필터" className="h-[88dvh] lg:hidden">
          <div className="flex h-14 shrink-0 items-center border-b border-line px-5 text-[15px] font-semibold">필터</div>
          <div className="flex-1 overflow-y-auto px-5">
            <FilterPanel facets={facets} config={config} />
          </div>
          <div className="pb-safe grid shrink-0 grid-cols-[1fr_2fr] gap-2 border-t border-line p-3">
            <ResetButton locked={config.locked} />
            <button onClick={() => setOpen(false)} className="h-12 bg-ink text-sm font-medium text-white">
              {pending ? "적용 중…" : `${total.toLocaleString()}개 상품 보기`}
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

function ResetButton({ locked }: { locked: string[] }) {
  const { clear } = useListing();
  return (
    <button
      onClick={() => clear(["gender", "group", "brand", "color", "size", "material", "cat", "price_min", "price_max", "instock", "sale"].filter((k) => !locked.includes(k)))}
      className="h-12 border border-line text-sm"
    >
      초기화
    </button>
  );
}
