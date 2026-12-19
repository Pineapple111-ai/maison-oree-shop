import Link from "next/link";
import { cn } from "@/lib/utils";

export function PageHeader({ title, desc, actions }: { title: string; desc?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold md:text-2xl">{title}</h1>
        {desc && <p className="mt-1 text-[13px] text-warmgrey">{desc}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, desc, children, className, actions }: { title?: string; desc?: string; children: React.ReactNode; className?: string; actions?: React.ReactNode }) {
  return (
    <section className={cn("border border-line bg-white p-4 md:p-6", className)}>
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            {title && <h2 className="text-[15px] font-semibold">{title}</h2>}
            {desc && <p className="mt-0.5 text-[12px] text-warmgrey">{desc}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Badge({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "green" | "red" | "gold" | "grey" }) {
  const tones = {
    default: "border-line-strong text-charcoal",
    green: "border-success/40 bg-success/5 text-success",
    red: "border-sale/40 bg-sale/5 text-sale",
    gold: "border-champagne/50 bg-champagne/10 text-champagne-deep",
    grey: "border-line bg-ivory text-warmgrey",
  };
  return <span className={cn("inline-flex h-6 items-center border px-2 text-[12px] whitespace-nowrap", tones[tone])}>{children}</span>;
}

export function LinkButton({ href, children, variant = "primary" }: { href: string; children: React.ReactNode; variant?: "primary" | "outline" }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-1.5 px-4 text-[13px] font-medium whitespace-nowrap",
        variant === "primary" ? "bg-ink text-white hover:bg-charcoal" : "border border-line-strong bg-white hover:border-ink",
      )}
    >
      {children}
    </Link>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="border border-dashed border-line-strong px-4 py-12 text-center text-[13px] text-warmgrey">{children}</div>;
}

/** 표 래퍼 (모바일에서 가로 스크롤) */
export function Table({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto border border-line bg-white">
      <table className="w-full min-w-[720px] text-left text-[13px] [&_td]:border-t [&_td]:border-line [&_td]:px-3 [&_td]:py-2.5 [&_th]:bg-ivory [&_th]:px-3 [&_th]:py-2.5 [&_th]:font-medium [&_th]:whitespace-nowrap [&_th]:text-charcoal">
        {children}
      </table>
    </div>
  );
}

export function Pager({ page, totalPages, makeHref }: { page: number; totalPages: number; makeHref: (p: number) => string }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2);
  return (
    <nav className="mt-4 flex flex-wrap items-center justify-center gap-1 text-[13px]">
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-1">
          {i > 0 && pages[i - 1] !== p - 1 && <span className="px-1 text-mute">…</span>}
          <Link href={makeHref(p)} className={cn("flex size-9 items-center justify-center border", p === page ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-ink")}>
            {p}
          </Link>
        </span>
      ))}
    </nav>
  );
}

/** 폼 필드 공통 */
export function F({ label, hint, children, className, required }: { label: string; hint?: string; children: React.ReactNode; className?: string; required?: boolean }) {
  return (
    <label className={cn("block space-y-1.5", className)}>
      <span className="block text-[13px] font-medium text-charcoal">
        {label}
        {required && <span className="ml-0.5 text-sale">*</span>}
      </span>
      {children}
      {hint && <span className="block text-[12px] text-warmgrey">{hint}</span>}
    </label>
  );
}

export const inputCls = "h-10 w-full border border-line bg-white px-3 text-[14px] focus:border-ink focus:outline-none";
export const textareaCls = "min-h-28 w-full border border-line bg-white p-3 text-[14px] focus:border-ink focus:outline-none";

export function Check({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-[14px]">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="size-4 accent-ink" />
      {label}
    </label>
  );
}
