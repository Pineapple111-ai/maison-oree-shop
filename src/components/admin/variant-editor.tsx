"use client";
import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ColorValue { value: string; label: string; swatch: string }
export interface VariantState {
  colors: ColorValue[];
  sizes: string[];
  /** key: `${color}|${size}` */
  stock: Record<string, number>;
}

const SIZE_PRESETS: { label: string; sizes: string[] }[] = [
  { label: "의류 XS~XL", sizes: ["XS", "S", "M", "L", "XL"] },
  { label: "하의 26~34", sizes: ["26", "28", "30", "32", "34"] },
  { label: "신발 230~280", sizes: ["230", "240", "250", "260", "270", "280"] },
  { label: "FREE", sizes: ["FREE"] },
];

/** 색상 × 사이즈 조합별 재고 입력 */
export function VariantEditor({ name, palette, initial }: { name: string; palette: ColorValue[]; initial: VariantState }) {
  const [state, setState] = useState<VariantState>(initial);
  const [sizeText, setSizeText] = useState(initial.sizes.join(", "));
  const [custom, setCustom] = useState("");
  const [bulk, setBulk] = useState("");

  const toggleColor = (c: ColorValue) =>
    setState((s) => ({ ...s, colors: s.colors.some((x) => x.value === c.value) ? s.colors.filter((x) => x.value !== c.value) : [...s.colors, c] }));
  const applySizes = (text: string) => {
    setSizeText(text);
    setState((s) => ({ ...s, sizes: [...new Set(text.split(/[,\s]+/).map((x) => x.trim().toUpperCase()).filter(Boolean))] }));
  };
  const total = useMemo(
    () => state.colors.reduce((sum, c) => sum + state.sizes.reduce((t, sz) => t + (state.stock[`${c.value}|${sz}`] ?? 0), 0), 0),
    [state],
  );

  return (
    <div className="space-y-5">
      <input type="hidden" name={name} value={JSON.stringify(state)} />
      <div>
        <p className="mb-2 text-[13px] font-medium text-charcoal">색상 <span className="text-sale">*</span></p>
        <div className="flex flex-wrap gap-1.5">
          {palette.map((c) => {
            const on = state.colors.some((x) => x.value === c.value);
            return (
              <button key={c.value} type="button" onClick={() => toggleColor(c)} className={cn("inline-flex h-8 items-center gap-1.5 border px-2.5 text-[13px]", on ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink")}>
                <span className="size-3 rounded-full border border-black/10" style={{ background: c.swatch }} />
                {c.label}
              </button>
            );
          })}
          {state.colors.filter((c) => !palette.some((p) => p.value === c.value)).map((c) => (
            <span key={c.value} className="inline-flex h-8 items-center gap-1.5 border border-ink bg-ink px-2.5 text-[13px] text-white">
              {c.label}
              <button type="button" aria-label="삭제" onClick={() => toggleColor(c)}><X className="size-3.5" /></button>
            </span>
          ))}
        </div>
        <div className="mt-2 flex gap-2">
          <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="목록에 없는 색상 (예: 라벤더)" className="h-9 w-56 border border-line px-3 text-[13px] focus:border-ink focus:outline-none" />
          <button
            type="button"
            onClick={() => {
              const label = custom.trim();
              if (!label) return;
              const value = label.toLowerCase().replace(/\s+/g, "-");
              if (!state.colors.some((c) => c.value === value)) setState((s) => ({ ...s, colors: [...s.colors, { value, label, swatch: "#cccccc" }] }));
              setCustom("");
            }}
            className="h-9 border border-line-strong px-3 text-[13px] hover:border-ink"
          >
            추가
          </button>
        </div>
      </div>

      <div>
        <p className="mb-2 text-[13px] font-medium text-charcoal">사이즈 <span className="text-sale">*</span></p>
        <input value={sizeText} onChange={(e) => applySizes(e.target.value)} placeholder="쉼표로 구분 (예: S, M, L)" className="h-10 w-full max-w-md border border-line px-3 text-[14px] focus:border-ink focus:outline-none" />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {SIZE_PRESETS.map((p) => (
            <button key={p.label} type="button" onClick={() => applySizes(p.sizes.join(", "))} className="h-8 border border-line px-2.5 text-[12px] hover:border-ink">{p.label}</button>
          ))}
        </div>
      </div>

      {state.colors.length > 0 && state.sizes.length > 0 && (
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13px] font-medium text-charcoal">재고 (총 {total.toLocaleString()}개)</p>
            <div className="flex gap-2">
              <input value={bulk} onChange={(e) => setBulk(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="수량" className="h-8 w-20 border border-line px-2 text-[13px]" />
              <button
                type="button"
                onClick={() => {
                  const n = Number(bulk || 0);
                  const stock: Record<string, number> = {};
                  state.colors.forEach((c) => state.sizes.forEach((sz) => (stock[`${c.value}|${sz}`] = n)));
                  setState((s) => ({ ...s, stock }));
                }}
                className="h-8 border border-line-strong px-2.5 text-[12px] hover:border-ink"
              >
                전체 같은 수량
              </button>
            </div>
          </div>
          <div className="overflow-x-auto border border-line">
            <table className="text-[13px]">
              <thead>
                <tr className="bg-ivory">
                  <th className="px-3 py-2 text-left font-medium">색상 \ 사이즈</th>
                  {state.sizes.map((sz) => <th key={sz} className="px-2 py-2 font-medium">{sz}</th>)}
                </tr>
              </thead>
              <tbody>
                {state.colors.map((c) => (
                  <tr key={c.value} className="border-t border-line">
                    <td className="px-3 py-1.5 whitespace-nowrap">{c.label}</td>
                    {state.sizes.map((sz) => {
                      const k = `${c.value}|${sz}`;
                      return (
                        <td key={sz} className="px-1 py-1">
                          <input
                            inputMode="numeric"
                            value={state.stock[k] ?? 0}
                            onChange={(e) => {
                              const n = Number(e.target.value.replace(/\D/g, "") || 0);
                              setState((s) => ({ ...s, stock: { ...s.stock, [k]: n } }));
                            }}
                            className="h-8 w-16 border border-line px-2 text-right tabular-nums focus:border-ink focus:outline-none"
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-1 text-[12px] text-warmgrey">재고가 모두 0이면 쇼핑몰에 품절로 표시됩니다.</p>
        </div>
      )}
    </div>
  );
}
