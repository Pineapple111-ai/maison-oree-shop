import type { Brand, BrandAlias } from "@/types/models";

/**
 * 입점 브랜드 (병행수입·정품 리셀 취급 브랜드).
 * 브랜드명은 텍스트로만 표기합니다. 로고·모노그램·브랜드 공식 이미지는 사용 권한 확보 전까지 등록하지 않습니다.
 * [slug, 영문명, 한글명, 국가, 인기 여부, 검색 별칭[]]
 */
const RAW: [string, string, string, string, boolean, string[]][] = [
  ["chanel", "CHANEL", "샤넬", "France", true, ["Chanel", "샤넬백"]],
  ["louis-vuitton", "LOUIS VUITTON", "루이비통", "France", true, ["Louis Vuitton", "LV", "루이 비통", "루비"]],
  ["hermes", "HERMÈS", "에르메스", "France", true, ["Hermes", "에르메스백"]],
  ["dior", "DIOR", "디올", "France", true, ["Christian Dior", "크리스찬 디올"]],
  ["gucci", "GUCCI", "구찌", "Italy", true, ["Gucci", "구치"]],
  ["prada", "PRADA", "프라다", "Italy", true, ["Prada"]],
  ["celine", "CELINE", "셀린느", "France", true, ["Celine", "셀린"]],
  ["saint-laurent", "SAINT LAURENT", "생로랑", "France", true, ["YSL", "입생로랑", "생 로랑"]],
  ["bottega-veneta", "BOTTEGA VENETA", "보테가 베네타", "Italy", true, ["Bottega", "보테가"]],
  ["loewe", "LOEWE", "로에베", "Spain", true, ["Loewe"]],
  ["fendi", "FENDI", "펜디", "Italy", false, ["Fendi"]],
  ["balenciaga", "BALENCIAGA", "발렌시아가", "France", false, ["Balenciaga", "발렌"]],
  ["burberry", "BURBERRY", "버버리", "United Kingdom", false, ["Burberry"]],
  ["valentino", "VALENTINO", "발렌티노", "Italy", false, ["Valentino Garavani", "발렌티노 가라바니"]],
  ["givenchy", "GIVENCHY", "지방시", "France", false, ["Givenchy"]],
  ["miu-miu", "MIU MIU", "미우미우", "Italy", true, ["Miu Miu", "미우 미우"]],
  ["the-row", "THE ROW", "더 로우", "United States", false, ["The Row", "더로우"]],
  ["maison-margiela", "MAISON MARGIELA", "메종 마르지엘라", "France", false, ["Margiela", "마르지엘라"]],
  ["thom-browne", "THOM BROWNE", "톰브라운", "United States", true, ["Thom Browne", "톰 브라운"]],
  ["moncler", "MONCLER", "몽클레르", "Italy", true, ["Moncler", "몽클레어"]],
  ["max-mara", "MAX MARA", "막스마라", "Italy", false, ["Max Mara", "막스 마라"]],
  ["loro-piana", "LORO PIANA", "로로피아나", "Italy", false, ["Loro Piana", "로로 피아나"]],
  ["brunello-cucinelli", "BRUNELLO CUCINELLI", "브루넬로 쿠치넬리", "Italy", false, ["Cucinelli", "쿠치넬리"]],
  ["ferragamo", "FERRAGAMO", "페라가모", "Italy", false, ["Salvatore Ferragamo", "살바토레 페라가모"]],
  ["christian-louboutin", "CHRISTIAN LOUBOUTIN", "크리스찬 루부탱", "France", false, ["Louboutin", "루부탱"]],
  ["jimmy-choo", "JIMMY CHOO", "지미추", "United Kingdom", false, ["Jimmy Choo", "지미 추"]],
  ["goyard", "GOYARD", "고야드", "France", false, ["Goyard"]],
  ["cartier", "CARTIER", "까르띠에", "France", true, ["Cartier", "카르티에"]],
  ["bvlgari", "BVLGARI", "불가리", "Italy", false, ["Bulgari"]],
  ["tiffany-co", "TIFFANY & CO.", "티파니앤코", "United States", false, ["Tiffany", "티파니"]],
  ["van-cleef-arpels", "VAN CLEEF & ARPELS", "반클리프 아펠", "France", false, ["Van Cleef", "반클리프", "반클"]],
  ["rolex", "ROLEX", "롤렉스", "Switzerland", true, ["Rolex"]],
  ["omega", "OMEGA", "오메가", "Switzerland", false, ["Omega"]],
  ["acne-studios", "ACNE STUDIOS", "아크네 스튜디오", "Sweden", false, ["Acne", "아크네"]],
];

const created = "2024-01-01T00:00:00.000Z";

export const brands: Brand[] = RAW.map(([slug, name, name_ko, country, popular], i) => ({
  id: `brand_${String(i + 1).padStart(3, "0")}`,
  slug,
  name,
  name_ko,
  description: `${name_ko}(${name}) 상품을 모았습니다.`,
  country,
  logo_url: null,
  cover_image_url: `/images/site/brand-cover-${(i % 6) + 1}.webp`,
  is_popular: popular,
  display_order: i,
  is_active: true,
  created_at: created,
  updated_at: created,
}));

export const brandAliases: BrandAlias[] = RAW.flatMap(([, , , , , aliases], i) =>
  aliases.map((alias, j) => ({
    id: `alias_${i + 1}_${j + 1}`,
    brand_id: `brand_${String(i + 1).padStart(3, "0")}`,
    alias,
  })),
);
