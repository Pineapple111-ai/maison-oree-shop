import Link from "next/link";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { cn } from "@/lib/utils";

export function ListingHeader({
  crumbs,
  eyebrow,
  title,
  description,
  tabs,
}: {
  crumbs: { label: string; href?: string }[];
  eyebrow?: string;
  title: string;
  description?: string | null;
  tabs?: { label: string; href: string; active?: boolean }[];
}) {
  return (
    <div className="container-x pt-5 pb-4 md:pt-8 md:pb-8">
      <Breadcrumbs items={crumbs} />
      <div className="mt-6 md:mt-10 md:text-center">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="text-[22px] font-semibold tracking-tight md:text-[30px]">{title}</h1>
        {description && <p className="mt-2 text-sm text-warmgrey">{description}</p>}
      </div>
      {tabs && tabs.length > 0 && (
        <ul className="scrollbar-none -mx-4 mt-6 flex gap-2 overflow-x-auto px-4 md:mt-8 md:flex-wrap md:justify-center">
          {tabs.map((t) => (
            <li key={t.href} className="shrink-0">
              <Link href={t.href} className={cn("inline-flex h-9 items-center border px-4 text-[13px]", t.active ? "border-ink bg-ink text-white" : "border-line hover:border-ink")}>
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
