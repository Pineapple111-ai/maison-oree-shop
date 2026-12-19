import type { Brand, BrandAlias } from "@/types/models";

/**
 * 개발용 가상 브랜드. 실제 상표와 무관합니다.
 * [slug, 영문명, 한글명, 국가, 인기 여부, 추가 별칭[]]
 */
const RAW: [string, string, string, string, boolean, string[]][] = [
  ["aurele-paris", "Aurèle Paris", "오렐 파리", "France", true, ["Aurele", "오렐"]],
  ["vauclair", "Vauclair", "보클레르", "France", true, ["보끌레르"]],
  ["hollis-grey", "Hollis Grey", "홀리스 그레이", "United Kingdom", true, ["홀리스", "HG"]],
  ["brevin-atelier", "Brevin Atelier", "브레빈 아틀리에", "Italy", true, ["브레빈"]],
  ["ostrova", "Ostrova", "오스트로바", "Denmark", false, []],
  ["linnea-vos", "Linnéa Vos", "린네아 보스", "Sweden", true, ["Linnea Vos", "린네아"]],
  ["calder-rowe", "Calder Rowe", "칼더 로우", "United States", false, ["칼더"]],
  ["mireille-saint-clos", "Mireille Saint-Clos", "미레유 생클로", "France", true, ["Mireille", "미레유", "MSC"]],
  ["noctem", "Noctem", "녹텀", "Belgium", true, ["녹템"]],
  ["fenwick-lane", "Fenwick Lane", "펜윅 레인", "United Kingdom", false, ["펜윅"]],
  ["studio-halden", "Studio Halden", "스튜디오 할덴", "Norway", false, ["할덴"]],
  ["ivoire-nord", "Ivoire Nord", "이부아르 노르", "France", false, ["이브와르"]],
  ["torvald", "Torvald", "토르발", "Germany", false, ["토르발드"]],
  ["sable-and-fern", "Sable & Fern", "세이블 앤 펀", "United Kingdom", false, ["Sable and Fern", "세이블"]],
  ["altamura", "Altamura", "알타무라", "Italy", true, []],
  ["kessler-mode", "Kessler Mode", "케슬러 모드", "Germany", false, ["케슬러"]],
  ["elowen", "Elowen", "엘로웬", "Ireland", false, []],
  ["rivoli-nine", "Rivoli Nine", "리볼리 나인", "France", false, ["Rivoli 9", "리볼리"]],
  ["marcello-vanti", "Marcello Vanti", "마르첼로 반티", "Italy", true, ["반티", "MV"]],
  ["odessa-blanc", "Odessa Blanc", "오데사 블랑", "France", false, ["오데사"]],
  ["thorne-ashby", "Thorne Ashby", "손 애슈비", "United Kingdom", false, ["Thorne", "애슈비"]],
  ["lucan-riva", "Lucan Riva", "루칸 리바", "Italy", false, ["루칸"]],
  ["wren-and-wilder", "Wren & Wilder", "렌 앤 와일더", "United States", false, ["Wren and Wilder", "렌앤와일더"]],
  ["haruto-sei", "Haruto Sei", "하루토 세이", "Japan", true, ["하루토"]],
  ["seoa-studio", "Seo-A Studio", "서아 스튜디오", "Korea", true, ["Seoa", "서아"]],
  ["dana-moret", "Dana Moret", "다나 모레", "France", false, ["다나모레"]],
  ["quillon", "Quillon", "퀼롱", "Switzerland", false, ["퀼론"]],
  ["valerian-cross", "Valerian Cross", "발레리안 크로스", "United Kingdom", false, ["발레리안"]],
  ["ondine-ferrer", "Ondine Ferrer", "온딘 페레", "Spain", false, ["온딘"]],
  ["grisaille", "Grisaille", "그리자유", "France", true, ["그리자이유"]],
  ["beaumarais", "Beaumarais", "보마레", "France", false, []],
  ["nordlys", "Nordlys", "노르뤼스", "Norway", false, ["노르딕"]],
  ["ardent-field", "Ardent Field", "아던트 필드", "United States", false, ["아던트"]],
  ["carrow-and-co", "Carrow & Co.", "캐로우 앤 코", "United Kingdom", false, ["Carrow and Co", "캐로우"]],
];

const DESCRIPTIONS = [
  "절제된 실루엣과 정교한 마감으로 일상의 품격을 완성하는 하우스.",
  "아카이브 테일러링을 현대적으로 재해석한 컨템포러리 레이블.",
  "장인 공방의 수작업 공정과 최상급 소재를 고집하는 레더 하우스.",
  "미니멀리즘과 기능성을 균형 있게 담아낸 북유럽 감성의 브랜드.",
  "시즌을 타지 않는 클래식 피스를 제안하는 프리미엄 레이블.",
];

const created = "2024-01-01T00:00:00.000Z";

export const brands: Brand[] = RAW.map(([slug, name, name_ko, country, popular], i) => ({
  id: `brand_${String(i + 1).padStart(3, "0")}`,
  slug,
  name,
  name_ko,
  description: DESCRIPTIONS[i % DESCRIPTIONS.length],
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
