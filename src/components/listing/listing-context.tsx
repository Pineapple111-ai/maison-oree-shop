"use client";

import { createContext, useCallback, useContext, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

interface ListingCtx {
  pending: boolean;
  /** 쿼리 일부를 변경 (null/빈값 → 삭제). 필터 변경 시 page 는 초기화 */
  update: (patch: Record<string, string | null>, opts?: { keepPage?: boolean }) => void;
  toggleValue: (key: string, value: string) => void;
  clear: (keys: string[]) => void;
  params: URLSearchParams;
}

const Ctx = createContext<ListingCtx | null>(null);

export function useListing() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useListing must be used within ListingProvider");
  return c;
}

export function ListingProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const params = new URLSearchParams(sp.toString());

  const push = useCallback(
    (next: URLSearchParams) => {
      const qs = next.toString();
      start(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
    },
    [pathname, router],
  );

  const update: ListingCtx["update"] = (patch, opts) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v == null || v === "") next.delete(k);
      else next.set(k, v);
    }
    if (!opts?.keepPage) next.delete("page");
    push(next);
  };

  const toggleValue: ListingCtx["toggleValue"] = (key, value) => {
    const cur = (sp.get(key) ?? "").split(",").filter(Boolean);
    const nextVals = cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value];
    update({ [key]: nextVals.join(",") || null });
  };

  const clear: ListingCtx["clear"] = (keys) => {
    const next = new URLSearchParams(sp.toString());
    keys.forEach((k) => next.delete(k));
    next.delete("page");
    push(next);
  };

  return <Ctx.Provider value={{ pending, update, toggleValue, clear, params }}>{children}</Ctx.Provider>;
}

/** 필터 적용 중 결과 영역을 흐리게 */
export function ListingResults({ children }: { children: React.ReactNode }) {
  const { pending } = useListing();
  return <div aria-busy={pending} className={cn("transition-opacity", pending && "pointer-events-none opacity-50")}>{children}</div>;
}
