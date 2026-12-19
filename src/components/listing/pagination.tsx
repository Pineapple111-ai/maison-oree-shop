import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** 서버 렌더링 페이지네이션 (검색엔진·뒤로가기 친화적인 링크 방식) */
export function Pagination({ page, totalPages, basePath, searchParams }: { page: number; totalPages: number; basePath: string; searchParams: Record<string, string | string[] | undefined> }) {
  if (totalPages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) {
      if (k === "page" || v == null) continue;
      sp.set(k, Array.isArray(v) ? v[0] : v);
    }
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };
  const windowSize = 5;
  const start = Math.max(1, Math.min(page - 2, totalPages - windowSize + 1));
  const pages = Array.from({ length: Math.min(windowSize, totalPages) }, (_, i) => start + i);
  return (
    <nav className="mt-16 flex items-center justify-center gap-1" aria-label="페이지">
      <Link href={href(Math.max(1, page - 1))} aria-disabled={page === 1} className={cn("inline-flex size-10 items-center justify-center", page === 1 && "pointer-events-none opacity-30")} aria-label="이전 페이지">
        <ChevronLeft className="size-4" />
      </Link>
      {pages.map((p) => (
        <Link key={p} href={href(p)} aria-current={p === page ? "page" : undefined} className={cn("inline-flex size-10 items-center justify-center text-sm", p === page ? "border-b border-ink font-semibold" : "text-warmgrey hover:text-ink")}>
          {p}
        </Link>
      ))}
      <Link href={href(Math.min(totalPages, page + 1))} aria-disabled={page === totalPages} className={cn("inline-flex size-10 items-center justify-center", page === totalPages && "pointer-events-none opacity-30")} aria-label="다음 페이지">
        <ChevronRight className="size-4" />
      </Link>
    </nav>
  );
}
