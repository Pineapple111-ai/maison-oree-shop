import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { catalog } from "@/lib/data";
import { ProductListing } from "@/components/listing/product-listing";
import { ListingHeader } from "@/components/listing/listing-header";

type Props = PageProps<"/category/[...slug]">;

async function load(slug: string[]) {
  const path = slug.map(decodeURIComponent).join("/");
  const category = await catalog.getCategoryByPath(path);
  if (!category) return null;
  const [crumbs, tree] = await Promise.all([catalog.getCategoryBreadcrumbs(category.id), catalog.getCategoryTree()]);
  return { category, crumbs, tree };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load((await params).slug);
  if (!data) return {};
  const title = data.crumbs.map((c) => c.name).join(" ");
  return {
    title,
    description: `${title} 상품을 브랜드·가격·색상·사이즈별로 찾아보세요.`,
    alternates: { canonical: `/category/${data.category.path}` },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const data = await load((await params).slug);
  if (!data) notFound();
  const { category, crumbs, tree } = data;
  const sp = await searchParams;

  // 형제 카테고리 탭 (같은 부모의 자식)
  const findNode = (nodes: typeof tree, id: string | null): (typeof tree)[number] | undefined => {
    for (const n of nodes) {
      if (n.id === id) return n;
      const f = findNode(n.children, id);
      if (f) return f;
    }
  };
  const self = findNode(tree, category.id);
  const parent = findNode(tree, category.parent_id);
  const tabsSource = self && self.children.length ? self : parent;
  const tabs = tabsSource
    ? [{ label: "전체", href: `/category/${tabsSource.path}`, active: tabsSource.id === category.id }, ...tabsSource.children.map((c) => ({ label: c.name, href: `/category/${c.path}`, active: c.id === category.id }))]
    : undefined;

  return (
    <>
      <ListingHeader
        crumbs={crumbs.map((c) => ({ label: c.name, href: `/category/${c.path}` }))}
        eyebrow={crumbs.map((c) => c.name_en).join(" · ")}
        title={category.depth === 0 ? `${category.name} 전체` : crumbs.slice(1).map((c) => c.name).join(" ")}
        tabs={tabs}
      />
      <ProductListing
        fixed={{ category: category.path }}
        searchParams={sp}
        basePath={`/category/${category.path}`}
        config={{ locked: ["cat"], categoryMode: "route", categoryTitle: "하위 카테고리" }}
      />
    </>
  );
}
