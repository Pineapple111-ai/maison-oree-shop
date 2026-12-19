"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Check, ChevronRight } from "lucide-react";
import type { FacetValue, ProductFacets } from "@/types/view";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { formatPrice } from "@/lib/format";
import { normalize } from "@/lib/search/normalize";
import { cn } from "@/lib/utils";
import { useListing } from "./listing-context";

export interface FilterConfig {
  /** 이 페이지에서 고정된 조건 (예: 브랜드 페이지의 brand) → 필터에서 숨김 */
  locked: string[];
  /** 카테고리 하위 이동 방식: route = /category/... 링크, param = ?cat= */
  categoryMode: "route" | "param";
  categoryTitle?: string;
}

const PRICE_PRESETS: [number | null, number | null, string][] = [
  [null, 300000, "30만원 이하"],
  [300000, 700000, "30만 – 70만원"],
  [700000, 1500000, "70만 – 150만원"],
  [1500000, 3000000, "150만 – 300만원"],
  [3000000, null, "300만원 이상"],
];

function Options({ k, values }: { k: string; values: FacetValue[] }) {
  const { params, toggleValue } = useListing();
  const selected = (params.get(k) ?? "").split(",");
  return (
    <ul className="space-y-2.5">
      {values.map((v) => (
        <li key={v.value}>
          <Checkbox
            checked={selected.includes(v.value)}
            onChange={() => toggleValue(k, v.value)}
            label={<span className="text-[13px]">{v.label} <span className="text-mute">{v.count}</span></span>}
          />
        </li>
      ))}
    </ul>
  );
}

function BrandOptions({ values }: { values: FacetValue[] }) {
  const [q, setQ] = useState("");
  const shown = useMemo(() => (q ? values.filter((v) => normalize(v.label).includes(normalize(q))) : values), [q, values]);
  return (
    <div>
      {values.length > 8 && (
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="브랜드 검색" className="mb-3 h-9 w-full border border-line px-2.5 text-[13px] outline-none focus:border-ink" />
      )}
      <div className="max-h-64 overflow-y-auto pr-1">
        <Options k="brand" values={shown} />
      </div>
    </div>
  );
}

function PriceFilter({ range }: { range: { min: number; max: number } }) {
  const { params, update } = useListing();
  const [min, setMin] = useState(params.get("price_min") ?? "");
  const [max, setMax] = useState(params.get("price_max") ?? "");
  const curMin = params.get("price_min"), curMax = params.get("price_max");
  return (
    <div className="space-y-3">
      <ul className="space-y-2">
        {PRICE_PRESETS.map(([a, b, label]) => {
          const on = (curMin ?? "") === (a?.toString() ?? "") && (curMax ?? "") === (b?.toString() ?? "") && (curMin || curMax);
          return (
            <li key={label}>
              <button
                onClick={() => { update({ price_min: on ? null : a?.toString() ?? null, price_max: on ? null : b?.toString() ?? null }); setMin(on ? "" : a?.toString() ?? ""); setMax(on ? "" : b?.toString() ?? ""); }}
                className={cn("inline-flex items-center gap-2 text-[13px]", on ? "font-semibold" : "text-charcoal")}
              >
                <span className={cn("inline-flex size-[18px] items-center justify-center rounded-full border", on ? "border-ink" : "border-line-strong")}>
                  {on && <span className="size-2 rounded-full bg-ink" />}
                </span>
                {label}
              </button>
            </li>
          );
        })}
      </ul>
      <form
        className="flex items-center gap-1.5"
        onSubmit={(e) => { e.preventDefault(); update({ price_min: min.replace(/\D/g, "") || null, price_max: max.replace(/\D/g, "") || null }); }}
      >
        <input inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))} placeholder={range.min ? String(range.min) : "최소"} aria-label="최소 가격" className="h-9 w-full min-w-0 border border-line px-2 text-[13px] outline-none focus:border-ink" />
        <span className="text-mute">~</span>
        <input inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))} placeholder={range.max ? String(range.max) : "최대"} aria-label="최대 가격" className="h-9 w-full min-w-0 border border-line px-2 text-[13px] outline-none focus:border-ink" />
        <button className="h-9 shrink-0 border border-ink px-3 text-[13px]">적용</button>
      </form>
      {range.max > 0 && <p className="text-[11px] text-mute">{formatPrice(range.min)} – {formatPrice(range.max)}</p>}
    </div>
  );
}

function ColorOptions({ values }: { values: FacetValue[] }) {
  const { params, toggleValue } = useListing();
  const selected = (params.get("color") ?? "").split(",");
  return (
    <ul className="grid grid-cols-5 gap-x-2 gap-y-3 lg:grid-cols-4">
      {values.map((v) => {
        const on = selected.includes(v.value);
        return (
          <li key={v.value}>
            <button onClick={() => toggleValue("color", v.value)} aria-pressed={on} className="flex w-full flex-col items-center gap-1.5">
              <span className={cn("relative inline-flex size-8 items-center justify-center rounded-full border", on ? "border-ink ring-1 ring-ink ring-offset-2" : "border-black/10")} style={{ backgroundColor: v.swatch }}>
                {on && <Check className={cn("size-3.5", ["ivory", "white", "beige", "silver"].includes(v.value) ? "text-ink" : "text-white")} strokeWidth={2.5} />}
              </span>
              <span className="text-[11px] text-charcoal">{v.label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function SizeOptions({ values }: { values: FacetValue[] }) {
  const { params, toggleValue } = useListing();
  const selected = (params.get("size") ?? "").split(",");
  return (
    <ul className="flex flex-wrap gap-1.5">
      {values.map((v) => {
        const on = selected.includes(v.value);
        return (
          <li key={v.value}>
            <button onClick={() => toggleValue("size", v.value)} aria-pressed={on} className={cn("h-9 min-w-12 border px-2.5 text-[12px]", on ? "border-ink bg-ink text-white" : "border-line hover:border-ink")}>
              {v.label}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function CategoryLinks({ values, mode }: { values: FacetValue[]; mode: FilterConfig["categoryMode"] }) {
  const { params, update } = useListing();
  const qs = new URLSearchParams(params.toString());
  qs.delete("page");
  qs.delete("cat");
  const current = params.get("cat");
  return (
    <ul className="space-y-1">
      {mode === "param" && current && (
        <li>
          <button onClick={() => update({ cat: null })} className="py-1 text-[13px] text-warmgrey underline">전체 카테고리</button>
        </li>
      )}
      {values.map((v) => (
        <li key={v.value}>
          {mode === "route" ? (
            <Link href={`/category/${v.value}${qs.toString() ? `?${qs}` : ""}`} className="flex items-center justify-between py-1.5 text-[13px] hover:underline">
              <span>{v.label} <span className="text-mute">{v.count}</span></span>
              <ChevronRight className="size-3.5 text-mute" />
            </Link>
          ) : (
            <button onClick={() => update({ cat: v.value })} className="flex w-full items-center justify-between py-1.5 text-left text-[13px] hover:underline">
              <span>{v.label} <span className="text-mute">{v.count}</span></span>
              <ChevronRight className="size-3.5 text-mute" />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

export function FilterPanel({ facets, config }: { facets: ProductFacets; config: FilterConfig }) {
  const { params, update } = useListing();
  const show = (k: string) => !config.locked.includes(k);
  const defaults = ["category", "gender", "group", "brand", "price", "color"].filter((k) => params.get(k) || k === "category" || k === "gender" || k === "price");

  return (
    <Accordion type="multiple" defaultValue={defaults}>
      {show("cat") && facets.category.length > 0 && (
        <AccordionItem value="category" title={config.categoryTitle ?? "카테고리"}>
          <CategoryLinks values={facets.category} mode={config.categoryMode} />
        </AccordionItem>
      )}
      {show("gender") && facets.gender.length > 1 && (
        <AccordionItem value="gender" title="성별"><Options k="gender" values={facets.gender} /></AccordionItem>
      )}
      {show("group") && facets.group.length > 1 && (
        <AccordionItem value="group" title="상품군"><Options k="group" values={facets.group} /></AccordionItem>
      )}
      {show("brand") && facets.brand.length > 0 && (
        <AccordionItem value="brand" title="브랜드"><BrandOptions values={facets.brand} /></AccordionItem>
      )}
      <AccordionItem value="price" title="가격"><PriceFilter range={facets.price} /></AccordionItem>
      {facets.color.length > 0 && <AccordionItem value="color" title="색상"><ColorOptions values={facets.color} /></AccordionItem>}
      {facets.size.length > 0 && <AccordionItem value="size" title="사이즈"><SizeOptions values={facets.size} /></AccordionItem>}
      {facets.material.length > 0 && <AccordionItem value="material" title="소재"><Options k="material" values={facets.material} /></AccordionItem>}
      <AccordionItem value="etc" title="재고 · 할인">
        <div className="space-y-3">
          <Checkbox checked={params.get("instock") === "1"} onChange={(e) => update({ instock: e.target.checked ? "1" : null })} label={<span className="text-[13px]">품절 상품 제외</span>} />
          {show("sale") && <Checkbox checked={params.get("sale") === "1"} onChange={(e) => update({ sale: e.target.checked ? "1" : null })} label={<span className="text-[13px]">할인 상품만</span>} />}
        </div>
      </AccordionItem>
    </Accordion>
  );
}
