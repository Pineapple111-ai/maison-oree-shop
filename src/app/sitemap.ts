import type { MetadataRoute } from "next";
import { catalog } from "@/lib/data";
import { PRODUCT_GROUPS } from "@/lib/constants";
import { absoluteUrl } from "@/lib/site";

/** 상품이 많아지면 generateSitemaps 로 분할 (5만 URL 단위) */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [brands, collections, tree] = await Promise.all([catalog.getBrands(), catalog.listCollections(), catalog.getCategoryTree()]);
  const paths: string[] = [];
  const walk = (nodes: typeof tree) => nodes.forEach((n) => { paths.push(`/category/${n.path}`); walk(n.children); });
  walk(tree);

  const products: { slug: string; updated_at: string }[] = [];
  for (let page = 1; ; page++) {
    const res = await catalog.listProductSlugs(page, 1000);
    products.push(...res.items);
    if (page >= res.totalPages) break;
  }

  return [
    { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/brands"), changeFrequency: "weekly", priority: 0.8 },
    ...PRODUCT_GROUPS.map((g) => ({ url: absoluteUrl(`/shop/${g}`), changeFrequency: "daily" as const, priority: 0.8 })),
    ...paths.map((p) => ({ url: absoluteUrl(p), changeFrequency: "daily" as const, priority: 0.7 })),
    ...collections.map((c) => ({ url: absoluteUrl(`/collections/${c.slug}`), changeFrequency: "daily" as const, priority: 0.7 })),
    ...brands.map((b) => ({ url: absoluteUrl(`/brands/${b.slug}`), changeFrequency: "weekly" as const, priority: 0.6 })),
    ...products.map((p) => ({ url: absoluteUrl(`/products/${p.slug}`), lastModified: p.updated_at, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...["/cs", "/cs/faq", "/cs/notices", "/cs/shipping", "/cs/returns", "/terms", "/privacy"].map((p) => ({ url: absoluteUrl(p), priority: 0.3 })),
  ];
}
