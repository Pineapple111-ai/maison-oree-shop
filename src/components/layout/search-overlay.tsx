"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Search, X } from "lucide-react";
import { Dialog as D } from "radix-ui";
import type { SearchSuggestion } from "@/types/view";
import { useUI } from "@/stores/ui";
import { useHistory } from "@/stores/history";
import { useHydrated } from "@/hooks/use-hydrated";
import { formatPrice } from "@/lib/format";

export function SearchOverlay({ popularKeywords }: { popularKeywords: string[] }) {
  const { searchOpen, setSearchOpen } = useUI();
  const hydrated = useHydrated();
  const { searches, addSearch, removeSearch, clearSearches } = useHistory();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [sug, setSug] = useState<SearchSuggestion | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 자동완성 (디바운스 180ms)
  useEffect(() => {
    const term = q.trim();
    if (!term) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        if (res.ok) setSug(await res.json());
      } catch {
        /* 취소됨 */
      }
    }, 180);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  const go = (term: string) => {
    const t = term.trim();
    if (!t) return;
    addSearch(t);
    setSearchOpen(false);
    setQ("");
    router.push(`/search?q=${encodeURIComponent(t)}`);
  };

  const close = () => setSearchOpen(false);
  const sugShown = q.trim() ? sug : null;
  const hasSug = sugShown && (sugShown.products.length || sugShown.brands.length || sugShown.categories.length || sugShown.keywords.length);

  return (
    <D.Root open={searchOpen} onOpenChange={setSearchOpen}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 hidden animate-fade-in bg-black/30 lg:block" />
        <D.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => { e.preventDefault(); inputRef.current?.focus(); }}
          className="fixed inset-0 z-50 flex animate-fade-in flex-col bg-white focus:outline-none lg:inset-x-0 lg:top-0 lg:bottom-auto lg:max-h-[80dvh]"
        >
          <D.Title className="sr-only">상품 검색</D.Title>
          <form
            role="search"
            onSubmit={(e) => { e.preventDefault(); go(q); }}
            className="container-x flex h-16 shrink-0 items-center gap-2 border-b border-line lg:h-24"
          >
            <button type="button" onClick={close} className="-ml-2 inline-flex size-10 items-center justify-center lg:hidden" aria-label="닫기">
              <ArrowLeft className="size-5" strokeWidth={1.5} />
            </button>
            <div className="flex flex-1 items-center gap-3 lg:mx-auto lg:max-w-3xl lg:border-b lg:border-ink lg:pb-2">
              <Search className="hidden size-5 lg:block" strokeWidth={1.5} />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                type="search"
                enterKeyHint="search"
                placeholder="브랜드, 상품명, 상품코드를 검색하세요"
                className="h-10 w-full bg-transparent text-base outline-none placeholder:text-mute lg:text-xl"
                aria-label="검색어"
              />
              {q && (
                <button type="button" onClick={() => setQ("")} aria-label="검색어 지우기" className="text-warmgrey">
                  <X className="size-4" />
                </button>
              )}
            </div>
            <button type="button" onClick={close} className="hidden size-10 items-center justify-center lg:inline-flex" aria-label="닫기">
              <X className="size-6" strokeWidth={1.3} />
            </button>
          </form>

          <div className="flex-1 overflow-y-auto">
            <div className="container-x py-6 lg:mx-auto lg:max-w-3xl lg:px-0">
              {q.trim() && hasSug ? (
                <div className="space-y-7">
                  {sugShown!.brands.length > 0 && (
                    <section>
                      <h3 className="mb-2 text-xs font-semibold tracking-wider text-warmgrey">브랜드</h3>
                      <ul>
                        {sugShown!.brands.map((b) => (
                          <li key={b.slug}>
                            <Link href={`/brands/${b.slug}`} onClick={close} className="flex items-baseline gap-2 py-2">
                              <span className="text-[15px] font-medium">{b.name}</span>
                              <span className="text-xs text-warmgrey">{b.name_ko}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {(sugShown!.keywords.length > 0 || sugShown!.categories.length > 0) && (
                    <section>
                      <h3 className="mb-2 text-xs font-semibold tracking-wider text-warmgrey">추천 검색어 · 카테고리</h3>
                      <ul>
                        {sugShown!.keywords.map((k) => (
                          <li key={k}><button onClick={() => go(k)} className="py-2 text-[15px]">{k}</button></li>
                        ))}
                        {sugShown!.categories.map((c) => (
                          <li key={c.path}>
                            <Link href={`/category/${c.path}`} onClick={close} className="block py-2 text-[15px] text-charcoal">{c.label}</Link>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                  {sugShown!.products.length > 0 && (
                    <section>
                      <h3 className="mb-2 text-xs font-semibold tracking-wider text-warmgrey">상품</h3>
                      <ul className="divide-y divide-line">
                        {sugShown!.products.map((p) => (
                          <li key={p.slug}>
                            <Link href={`/products/${p.slug}`} onClick={close} className="flex items-center gap-3 py-2.5">
                              <span className="relative size-14 shrink-0 bg-ivory">
                                <Image src={p.thumbnail_url} alt="" fill sizes="56px" className="object-cover" />
                              </span>
                              <span className="min-w-0">
                                <span className="block text-xs font-semibold">{p.brand}</span>
                                <span className="block truncate text-sm">{p.name}</span>
                                <span className="text-xs text-charcoal">{formatPrice(p.sale_price)}</span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                  <button onClick={() => go(q)} className="w-full border border-ink py-3 text-sm">‘{q.trim()}’ 검색 결과 전체보기</button>
                </div>
              ) : q.trim() && sugShown ? (
                <p className="py-10 text-center text-sm text-warmgrey">일치하는 추천어가 없습니다. Enter를 눌러 전체 검색해 보세요.</p>
              ) : (
                <div className="grid gap-10 lg:grid-cols-2">
                  <section>
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-sm font-semibold">최근 검색어</h3>
                      {hydrated && searches.length > 0 && <button onClick={clearSearches} className="text-xs text-warmgrey underline">전체 삭제</button>}
                    </div>
                    {hydrated && searches.length > 0 ? (
                      <ul className="flex flex-wrap gap-2">
                        {searches.map((s) => (
                          <li key={s} className="inline-flex items-center gap-1 border border-line pr-1.5 pl-3">
                            <button onClick={() => go(s)} className="py-1.5 text-[13px]">{s}</button>
                            <button onClick={() => removeSearch(s)} aria-label={`${s} 삭제`} className="p-1 text-mute"><X className="size-3" /></button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-mute">최근 검색어가 없습니다.</p>
                    )}
                  </section>
                  <section>
                    <h3 className="mb-3 text-sm font-semibold">인기 검색어</h3>
                    <ol className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                      {popularKeywords.map((k, i) => (
                        <li key={k}>
                          <button onClick={() => go(k)} className="flex items-center gap-3 text-[14px]">
                            <span className={i < 3 ? "w-4 font-display text-base text-champagne" : "w-4 font-display text-base text-mute"}>{i + 1}</span>
                            {k}
                          </button>
                        </li>
                      ))}
                    </ol>
                  </section>
                </div>
              )}
            </div>
          </div>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
