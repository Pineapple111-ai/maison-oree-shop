import Link from "next/link";
import { absoluteUrl } from "@/lib/site";
import { JsonLd } from "./json-ld";

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  const all = [{ label: "홈", href: "/" }, ...items];
  return (
    <>
      <nav aria-label="현재 위치" className="text-[12px] text-warmgrey">
        <ol className="flex flex-wrap items-center gap-1.5">
          {all.map((it, i) => (
            <li key={i} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden className="text-line-strong">/</span>}
              {it.href && i < all.length - 1 ? <Link href={it.href} className="hover:text-ink">{it.label}</Link> : <span className="text-charcoal" aria-current="page">{it.label}</span>}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.label, item: it.href ? absoluteUrl(it.href) : undefined })),
        }}
      />
    </>
  );
}
