"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { BrandWithCount } from "@/types/view";
import { normalize } from "@/lib/search/normalize";
import { cn } from "@/lib/utils";

type Mode = "popular" | "az" | "ko";
const CHO = ["ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
const MERGE: Record<string, string> = { ㄲ: "ㄱ", ㄸ: "ㄷ", ㅃ: "ㅂ", ㅆ: "ㅅ", ㅉ: "ㅈ" };

function initialKo(s: string) {
  const code = s.charCodeAt(0) - 0xac00;
  if (code < 0 || code > 11171) return "#";
  const c = CHO[Math.floor(code / 588)];
  return MERGE[c] ?? c;
}
function initialEn(s: string) {
  const c = s.normalize("NFD")[0].toUpperCase();
  return /[A-Z]/.test(c) ? c : "#";
}

export function BrandDirectory({ brands, initialMode }: { brands: BrandWithCount[]; initialMode: Mode }) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const nq = normalize(q);
    return nq ? brands.filter((b) => normalize(b.name).includes(nq) || normalize(b.name_ko).includes(nq)) : brands;
  }, [brands, q]);

  const groups = useMemo(() => {
    if (mode === "popular") return null;
    const key = mode === "az" ? (b: BrandWithCount) => initialEn(b.name) : (b: BrandWithCount) => initialKo(b.name_ko);
    const sorted = [...filtered].sort((a, b) => (mode === "az" ? a.name.localeCompare(b.name, "en") : a.name_ko.localeCompare(b.name_ko, "ko")));
    const m = new Map<string, BrandWithCount[]>();
    for (const b of sorted) {
      const k = key(b);
      m.set(k, [...(m.get(k) ?? []), b]);
    }
    return [...m.entries()];
  }, [filtered, mode]);

  const popular = filtered.filter((b) => b.is_popular).sort((a, b) => b.product_count - a.product_count);

  return (
    <div className="container-x">
      <div className="sticky top-14 z-10 -mx-4 border-b border-line bg-white px-4 pb-3 md:mx-0 md:px-0 lg:top-[129px]">
        <div className="flex flex-col gap-3 pt-3 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-1" role="tablist">
            {([["popular", "인기 브랜드"], ["az", "A–Z"], ["ko", "가나다"]] as [Mode, string][]).map(([m, label]) => (
              <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={cn("h-9 px-4 text-[13px]", mode === m ? "bg-ink text-white" : "border border-line")}>
                {label}
              </button>
            ))}
          </div>
          <label className="flex h-10 items-center gap-2 border border-line px-3 md:w-72">
            <Search className="size-4 text-warmgrey" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="브랜드명 검색 (한글/영문)" className="w-full text-[15px] outline-none md:text-sm" />
          </label>
        </div>
        {groups && (
          <ul className="scrollbar-none mt-3 flex gap-3 overflow-x-auto text-[13px] text-warmgrey">
            {groups.map(([k]) => (
              <li key={k}><a href={`#idx-${k}`} className="hover:text-ink">{k}</a></li>
            ))}
          </ul>
        )}
      </div>

      {mode === "popular" ? (
        <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4">
          {popular.map((b) => (
            <li key={b.id}>
              <Link href={`/brands/${b.slug}`} className="group block">
                <div className="relative flex aspect-[3/2] items-center justify-center overflow-hidden bg-ivory">
                  {b.cover_image_url && <Image src={b.cover_image_url} alt="" fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover opacity-90" />}
                  <span className="relative px-3 text-center font-display text-lg tracking-[0.12em] text-white mix-blend-difference md:text-2xl">{b.name}</span>
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-[13px]">{b.name_ko}</span>
                  <span className="text-xs text-mute">{b.product_count}개</span>
                </div>
              </Link>
            </li>
          ))}
          {!popular.length && <li className="col-span-full py-20 text-center text-sm text-warmgrey">검색 결과가 없습니다.</li>}
        </ul>
      ) : (
        <div className="mt-6">
          {groups!.map(([k, list]) => (
            <section key={k} id={`idx-${k}`} className="scroll-mt-48 border-b border-line py-6 md:grid md:grid-cols-[80px_1fr]">
              <h2 className="mb-3 font-display text-2xl md:mb-0">{k}</h2>
              <ul className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((b) => (
                  <li key={b.id}>
                    <Link href={`/brands/${b.slug}`} className="flex items-baseline justify-between gap-3 hover:underline">
                      <span>
                        <span className="text-[15px] font-medium">{mode === "az" ? b.name : b.name_ko}</span>
                        <span className="ml-2 text-xs text-warmgrey">{mode === "az" ? b.name_ko : b.name}</span>
                      </span>
                      <span className="text-xs text-mute">{b.product_count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {!groups!.length && <p className="py-20 text-center text-sm text-warmgrey">검색 결과가 없습니다.</p>}
        </div>
      )}
    </div>
  );
}
