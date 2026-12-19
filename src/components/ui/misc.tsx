import * as React from "react";
import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse bg-ivory-deep", className)} />;
}

/** 실제 연동 전 기능임을 표시하는 개발용 안내 */
export function DevNotice({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("border border-dashed border-champagne/60 bg-ivory px-3 py-2 text-xs leading-relaxed text-champagne-deep", className)}>
      <span className="mr-1.5 font-semibold">개발용</span>
      {children}
    </p>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <p className="text-[15px] font-medium">{title}</p>
      {description && <p className="mt-2 text-sm text-warmgrey">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, description, children }: { eyebrow?: string; title: string; description?: string; children?: React.ReactNode }) {
  return (
    <div className="border-b border-line py-8 md:py-12">
      <div className="container-x">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="text-2xl font-semibold tracking-tight md:text-[28px]">{title}</h1>
        {description && <p className="mt-2 text-sm text-warmgrey">{description}</p>}
        {children}
      </div>
    </div>
  );
}
