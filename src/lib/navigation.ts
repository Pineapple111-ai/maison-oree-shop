import "server-only";
import { catalog, content } from "@/lib/data";
import { GROUP_LABELS, PRODUCT_GROUPS } from "@/lib/constants";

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
  const [tree, brands, keywords, notices, collections] = await Promise.all([
    catalog.getCategoryTree(),
    catalog.getBrands(),
    content.getPopularKeywords(),
    content.getBanners("notice_bar"),
    catalog.listCollections(),
  ]);

  const genderItems: NavItem[] = tree.map((root) => ({
    key: root.slug,
    label: root.name,
    href: `/category/${root.path}`,
    columns: root.children.map((g) => ({
      title: g.name,
      href: `/category/${g.path}`,
      links: g.children.map((l) => ({ label: l.name, href: `/category/${l.path}` })),
    })),
    feature: { image: `/images/site/cat-${root.slug}.webp`, title: `${root.name} 신상품`, href: `/collections/new?gender=${root.slug}` },
  }));

  const groupItems: NavItem[] = PRODUCT_GROUPS.map((group) => ({
    key: group,
    label: GROUP_LABELS[group].ko,
    href: `/shop/${group}`,
    columns: tree.flatMap((root) =>
      root.children
        .filter((g) => g.group === group)
        .map((g) => ({
          title: `${root.name} ${g.name}`,
          href: `/category/${g.path}`,
          links: g.children.map((l) => ({ label: l.name, href: `/category/${l.path}` })),
        })),
    ),
    feature: { image: `/images/site/cat-${group}.webp`, title: `${GROUP_LABELS[group].ko} 전체보기`, href: `/shop/${group}` },
  }));

  const seasonal = collections.filter((c) => c.kind !== "system");

  const az = [...brands].sort((a, b) => a.name.localeCompare(b.name));
  const perCol = Math.ceil(az.length / 4);
  const brandColumns: NavColumn[] = Array.from({ length: 4 }, (_, i) => ({
    title: i === 0 ? `전체 브랜드 A–Z (${az.length})` : "",
    href: "/brands",
    links: az.slice(i * perCol, (i + 1) * perCol).map((b) => ({ label: b.name, href: `/brands/${b.slug}` })),
  }));

  const items: NavItem[] = [
    { key: "brand", label: "브랜드", href: "/brands", columns: brandColumns, feature: { image: "/images/site/brand-cover-1.webp", title: "브랜드 전체보기", href: "/brands" } },
    {
      key: "new", label: "신상품", href: "/collections/new",
      columns: [{ title: "신상품", href: "/collections/new", links: [{ label: "전체 신상품", href: "/collections/new" }, ...PRODUCT_GROUPS.map((g) => ({ label: GROUP_LABELS[g].ko, href: `/collections/new?group=${g}` }))] },
        { title: "기획전", href: "/collections/new", links: seasonal.map((c) => ({ label: c.title, href: `/collections/${c.slug}` })) }],
    },
    {
      key: "best", label: "베스트", href: "/collections/best",
      columns: [{ title: "베스트", href: "/collections/best", links: [{ label: "전체 베스트", href: "/collections/best" }, { label: "남성 베스트", href: "/collections/best?gender=men" }, { label: "여성 베스트", href: "/collections/best?gender=women" }, { label: "추천 상품", href: "/collections/recommended" }, { label: "남녀공용", href: "/collections/unisex" }] }],
    },
    ...groupItems,
    ...genderItems,
    { key: "sale", label: "세일", href: "/collections/sale", accent: true },
  ];

  return {
    items,
    brands: brands.map((b) => ({ slug: b.slug, name: b.name, name_ko: b.name_ko, is_popular: b.is_popular, count: b.product_count })),
    popularKeywords: keywords,
    noticeBar: notices.map((n) => ({ title: n.title, href: n.link_url })),
  };
}
