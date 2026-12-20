import "server-only";
import { catalog, content } from "@/lib/data";
import { GROUP_LABELS } from "@/lib/constants";
import type { ProductGroup } from "@/types/models";

export interface NavLink {
  label: string;
  href: string;
}
export interface NavColumn {
  title: string;
  href: string;
  links: NavLink[];
}
export interface NavItem {
  key: string;
  label: string;
  href: string;
  accent?: boolean;
  columns?: NavColumn[];
  feature?: { image: string; title: string; href: string };
}
export interface NavigationData {
  items: NavItem[];
  brands: { slug: string; name: string; name_ko: string; is_popular: boolean; count: number }[];
  popularKeywords: string[];
  noticeBar: { title: string; href: string | null }[];
}

/** 헤더·모바일 메뉴 데이터. 카테고리/브랜드가 늘어나도 코드 수정 없이 반영됩니다. */
export async function getNavigation(): Promise<NavigationData> {
  const [tree, brands, keywords, notices] = await Promise.all([
    catalog.getCategoryTree(),
    catalog.getBrands(),
    content.getPopularKeywords(),
    content.getBanners("notice_bar"),
  ]);

  /** 카테고리별 메뉴: 첫 열은 세부 분류, 나머지 열은 해당 상품이 있는 브랜드 */
  const menuOf = async (key: string, label: string, href: string, group: ProductGroup, leaf: string[] | undefined, sub: NavLink[], image?: string): Promise<NavItem> => {
    const res = await catalog.listProducts({ group: [group], leaf, pageSize: 1 });
    const join = href.includes("?") ? "&" : "?";
    const brandLinks = [...res.facets.brand].sort((a, b) => a.label.localeCompare(b.label)).map((f) => ({ label: f.label, href: `${href}${join}brand=${f.value}` }));
    const per = Math.max(8, Math.ceil(brandLinks.length / 3));
    const brandCols: NavColumn[] = [0, 1, 2]
      .map((i) => ({ title: i === 0 ? "브랜드" : "", href, links: brandLinks.slice(i * per, (i + 1) * per) }))
      .filter((c) => c.links.length);
    return { key, label, href, columns: [{ title: label, href, links: [{ label: `${label} 전체`, href }, ...sub] }, ...brandCols], feature: image ? { image, title: `${label} 전체 보기`, href } : undefined };
  };
  const leavesOf = (group: ProductGroup, exclude: string[] = []) => {
    const seen = new Map<string, string>();
    for (const root of tree) for (const g of root.children) if (g.group === group) for (const l of g.children) if (!exclude.includes(l.slug) && !seen.has(l.slug)) seen.set(l.slug, l.name);
    return [...seen].map(([slug, name]) => ({ label: name, href: `/shop/${group}?type=${slug}` }));
  };
  const genderLinks = (group: ProductGroup) => tree.map((root) => ({ label: `${root.name} ${GROUP_LABELS[group].ko}`, href: `/shop/${group}?gender=${root.slug}` }));

  const az = [...brands].sort((a, b) => a.name.localeCompare(b.name));
  const perCol = Math.ceil(az.length / 4);
  const brandColumns: NavColumn[] = Array.from({ length: 4 }, (_, i) => ({
    title: i === 0 ? `전체 브랜드 (${az.length})` : "",
    href: "/brands",
    links: az.slice(i * perCol, (i + 1) * perCol).map((b) => ({ label: b.name, href: `/brands/${b.slug}` })),
  }));

  const WALLETS = ["wallets", "card-wallets"];
  const WATCHES = ["watches"];
  const items: NavItem[] = [
    { key: "brand", label: "BRAND", href: "/brands", columns: brandColumns },
    ...(await Promise.all([
      menuOf("clothing", "의류", "/shop/clothing", "clothing", undefined, [...genderLinks("clothing"), ...leavesOf("clothing")], "/images/site2/cat-clothing.webp"),
      menuOf("bags", "가방", "/shop/bags", "bags", undefined, [...genderLinks("bags"), ...leavesOf("bags")], "/images/site2/cat-bags.webp"),
      menuOf("wallets", "지갑", "/shop/accessories?type=wallets,card-wallets", "accessories", WALLETS, leavesOf("accessories").filter((l) => WALLETS.some((w) => l.href.endsWith(`=${w}`))), "/images/site2/cat-wallets.webp"),
      menuOf("shoes", "신발", "/shop/shoes", "shoes", undefined, [...genderLinks("shoes"), ...leavesOf("shoes")], "/images/site2/cat-shoes.webp"),
      menuOf("accessories", "악세사리", "/shop/accessories", "accessories", undefined, leavesOf("accessories", [...WALLETS, ...WATCHES]), "/images/site2/cat-accessories.webp"),
      menuOf("watches", "시계", "/shop/accessories?type=watches", "accessories", WATCHES, genderLinks("accessories").map((l) => ({ label: l.label.replace("액세서리", "시계"), href: `${l.href}&type=watches` })), "/images/site2/cat-watches.webp"),
    ])),
  ];

  return {
    items,
    brands: brands.map((b) => ({ slug: b.slug, name: b.name, name_ko: b.name_ko, is_popular: b.is_popular, count: b.product_count })),
    popularKeywords: keywords,
    noticeBar: notices.map((n) => ({ title: n.title, href: n.link_url })),
  };
}
