import type { Category, Gender, ProductGroup } from "@/types/models";

/**
 * 카테고리 트리 원본.
 * 성별(0) → 상품군(1) → 세부 품목(2) → (필요 시 3단계) 로 확장 가능합니다.
 * meta 는 Mock 상품 생성 전용 정보입니다 (DB에는 저장하지 않음).
 */
export type SizeType = "apparel" | "bottom" | "shoes" | "one" | "ring" | "belt";

export interface LeafMeta {
  shape: string; // 자체 제작 이미지 실루엣 키
  sizeType: SizeType;
  nouns: [string, string][]; // [한글, 영문] 상품명 명사 후보
  priceRange: [number, number]; // 만원 단위
  materials: string[];
}

interface LeafDef {
  slug: string;
  name: string;
  name_en: string;
  meta: LeafMeta;
}

const M = {
  cotton: "코튼",
  cashmere: "캐시미어",
  wool: "울",
  silk: "실크",
  linen: "린넨",
  leather: "레더",
  calfskin: "카프스킨",
  suede: "스웨이드",
  nylon: "나일론",
  denim: "데님",
  canvas: "캔버스",
  down: "구스다운",
  metal: "메탈",
  silver: "실버 925",
  gold: "골드 플레이팅",
  acetate: "아세테이트",
  poly: "폴리에스터",
};

const leaf = (
  slug: string,
  name: string,
  name_en: string,
  shape: string,
  sizeType: SizeType,
  nouns: [string, string][],
  priceRange: [number, number],
  materials: string[],
): LeafDef => ({ slug, name, name_en, meta: { shape, sizeType, nouns, priceRange, materials } });

const commonClothing = {
  tshirts: leaf("t-shirts", "티셔츠", "T-Shirts", "tee", "apparel", [["로고 티셔츠", "Logo T-Shirt"], ["크루넥 티셔츠", "Crewneck Tee"], ["오버사이즈 티셔츠", "Oversized Tee"]], [15, 60], [M.cotton, M.silk]),
  shirts: leaf("shirts", "셔츠", "Shirts", "shirt", "apparel", [["옥스포드 셔츠", "Oxford Shirt"], ["포플린 셔츠", "Poplin Shirt"], ["오버 셔츠", "Overshirt"]], [30, 110], [M.cotton, M.linen, M.silk]),
  knit: leaf("knit", "니트", "Knitwear", "knit", "apparel", [["크루넥 니트", "Crewneck Knit"], ["터틀넥 니트", "Turtleneck Knit"], ["케이블 니트", "Cable Knit"]], [40, 180], [M.cashmere, M.wool]),
  jackets: leaf("jackets", "재킷", "Jackets", "jacket", "apparel", [["테일러드 재킷", "Tailored Jacket"], ["싱글 블레이저", "Single Blazer"], ["레더 재킷", "Leather Jacket"]], [90, 450], [M.wool, M.leather, M.cotton]),
  coats: leaf("coats", "코트", "Coats", "coat", "apparel", [["캐시미어 코트", "Cashmere Coat"], ["트렌치 코트", "Trench Coat"], ["발마칸 코트", "Balmacaan Coat"]], [150, 600], [M.cashmere, M.wool, M.cotton]),
  padding: leaf("padding", "패딩", "Down & Padding", "puffer", "apparel", [["숏 다운 재킷", "Short Down Jacket"], ["후디드 패딩", "Hooded Puffer"], ["다운 베스트", "Down Vest"]], [120, 380], [M.down, M.nylon]),
  pants: leaf("pants", "팬츠", "Trousers", "pants", "bottom", [["울 트라우저", "Wool Trousers"], ["와이드 팬츠", "Wide Pants"], ["플리츠 팬츠", "Pleated Pants"]], [35, 140], [M.wool, M.cotton, M.linen]),
  denim: leaf("denim", "데님", "Denim", "jeans", "bottom", [["스트레이트 진", "Straight Jeans"], ["와이드 데님", "Wide Denim"], ["워시드 진", "Washed Jeans"]], [30, 90], [M.denim]),
  training: leaf("training", "트레이닝웨어", "Activewear", "track", "apparel", [["트랙 재킷", "Track Jacket"], ["조거 팬츠", "Jogger Pants"], ["트랙 수트", "Track Suit"]], [30, 120], [M.poly, M.cotton]),
};

const MEN_TREE: { slug: string; name: string; name_en: string; group: ProductGroup; leaves: LeafDef[] }[] = [
  {
    slug: "clothing", name: "의류", name_en: "Clothing", group: "clothing",
    leaves: [
      commonClothing.tshirts, commonClothing.shirts, commonClothing.knit,
      leaf("sweatshirts", "맨투맨", "Sweatshirts", "sweat", "apparel", [["로고 스웨트셔츠", "Logo Sweatshirt"], ["루프백 맨투맨", "Loopback Sweatshirt"]], [30, 90], [M.cotton]),
      leaf("hoodies", "후드", "Hoodies", "hoodie", "apparel", [["후드 스웨트셔츠", "Hooded Sweatshirt"], ["집업 후디", "Zip-Up Hoodie"]], [35, 110], [M.cotton]),
      commonClothing.jackets, commonClothing.coats, commonClothing.padding, commonClothing.pants, commonClothing.denim,
      leaf("shorts", "쇼츠", "Shorts", "shorts", "bottom", [["버뮤다 쇼츠", "Bermuda Shorts"], ["스윔 쇼츠", "Swim Shorts"]], [20, 70], [M.cotton, M.linen, M.nylon]),
      commonClothing.training,
    ],
  },
  {
    slug: "bags", name: "가방", name_en: "Bags", group: "bags",
    leaves: [
      leaf("crossbody", "크로스백", "Crossbody Bags", "cross", "one", [["메신저 백", "Messenger Bag"], ["카메라 백", "Camera Bag"]], [70, 260], [M.calfskin, M.nylon, M.canvas]),
      leaf("shoulder", "숄더백", "Shoulder Bags", "shoulder", "one", [["숄더 백", "Shoulder Bag"]], [90, 320], [M.calfskin, M.canvas]),
      leaf("backpacks", "백팩", "Backpacks", "backpack", "one", [["레더 백팩", "Leather Backpack"], ["나일론 백팩", "Nylon Backpack"]], [80, 300], [M.calfskin, M.nylon]),
      leaf("tote", "토트백", "Tote Bags", "tote", "one", [["쇼퍼 토트", "Shopper Tote"], ["캔버스 토트", "Canvas Tote"]], [60, 280], [M.calfskin, M.canvas]),
      leaf("clutch", "클러치", "Clutches", "clutch", "one", [["도큐먼트 클러치", "Document Clutch"], ["파우치", "Pouch"]], [40, 150], [M.calfskin]),
      leaf("business", "비즈니스백", "Briefcases", "briefcase", "one", [["브리프케이스", "Briefcase"], ["서류 가방", "Document Case"]], [120, 380], [M.calfskin]),
      leaf("travel", "여행용 가방", "Travel Bags", "travel", "one", [["위크엔더 백", "Weekender Bag"], ["더플 백", "Duffle Bag"]], [120, 420], [M.calfskin, M.canvas, M.nylon]),
    ],
  },
  {
    slug: "shoes", name: "신발", name_en: "Shoes", group: "shoes",
    leaves: [
      leaf("sneakers", "스니커즈", "Sneakers", "sneaker", "shoes", [["로우탑 스니커즈", "Low-Top Sneakers"], ["러너 스니커즈", "Runner Sneakers"]], [45, 140], [M.calfskin, M.suede, M.canvas]),
      leaf("loafers", "로퍼", "Loafers", "loafer", "shoes", [["페니 로퍼", "Penny Loafers"], ["홀스빗 로퍼", "Horsebit Loafers"]], [60, 180], [M.calfskin, M.suede]),
      leaf("dress-shoes", "구두", "Dress Shoes", "derby", "shoes", [["더비 슈즈", "Derby Shoes"], ["옥스포드 슈즈", "Oxford Shoes"]], [70, 200], [M.calfskin]),
      leaf("boots", "부츠", "Boots", "boot", "shoes", [["첼시 부츠", "Chelsea Boots"], ["컴뱃 부츠", "Combat Boots"]], [80, 240], [M.calfskin, M.suede]),
      leaf("sandals", "샌들", "Sandals", "sandal", "shoes", [["레더 샌들", "Leather Sandals"]], [30, 110], [M.calfskin]),
      leaf("slippers", "슬리퍼", "Slides", "slide", "shoes", [["슬라이드", "Slides"], ["뮬 슬리퍼", "Mule Slippers"]], [20, 80], [M.calfskin, M.suede]),
    ],
  },
  {
    slug: "accessories", name: "액세서리", name_en: "Accessories", group: "accessories",
    leaves: [
      leaf("wallets", "지갑", "Wallets", "wallet", "one", [["반지갑", "Bifold Wallet"], ["장지갑", "Long Wallet"]], [25, 90], [M.calfskin]),
      leaf("card-wallets", "카드지갑", "Card Holders", "cardholder", "one", [["카드 홀더", "Card Holder"]], [15, 50], [M.calfskin]),
      leaf("belts", "벨트", "Belts", "belt", "belt", [["레더 벨트", "Leather Belt"], ["리버서블 벨트", "Reversible Belt"]], [25, 80], [M.calfskin]),
      leaf("hats", "모자", "Hats", "cap", "one", [["볼캡", "Baseball Cap"], ["비니", "Beanie"]], [15, 50], [M.cotton, M.wool]),
      leaf("eyewear", "안경", "Optical", "glasses", "one", [["라운드 안경", "Round Optical Frame"]], [25, 70], [M.acetate, M.metal]),
      leaf("sunglasses", "선글라스", "Sunglasses", "sunglasses", "one", [["스퀘어 선글라스", "Square Sunglasses"], ["에비에이터", "Aviator Sunglasses"]], [30, 80], [M.acetate, M.metal]),
      leaf("scarves", "스카프", "Scarves", "scarf", "one", [["캐시미어 머플러", "Cashmere Muffler"], ["실크 스카프", "Silk Scarf"]], [20, 90], [M.cashmere, M.silk]),
      leaf("jewelry", "주얼리", "Jewelry", "necklace", "one", [["체인 네크리스", "Chain Necklace"], ["시그넷 링", "Signet Ring"]], [30, 150], [M.silver, M.gold]),
      leaf("watches", "시계", "Watches", "watch", "one", [["오토매틱 워치", "Automatic Watch"], ["드레스 워치", "Dress Watch"]], [150, 900], [M.metal, M.leather]),
      leaf("etc", "기타 액세서리", "Other Accessories", "keyring", "one", [["키링", "Key Ring"], ["넥타이", "Silk Tie"]], [10, 40], [M.metal, M.silk]),
    ],
  },
];

const WOMEN_TREE: typeof MEN_TREE = [
  {
    slug: "clothing", name: "의류", name_en: "Clothing", group: "clothing",
    leaves: [
      commonClothing.tshirts,
      leaf("blouses", "블라우스", "Blouses", "blouse", "apparel", [["실크 블라우스", "Silk Blouse"], ["타이넥 블라우스", "Tie-Neck Blouse"]], [40, 160], [M.silk, M.cotton]),
      commonClothing.shirts, commonClothing.knit,
      leaf("cardigans", "카디건", "Cardigans", "cardigan", "apparel", [["V넥 카디건", "V-Neck Cardigan"], ["크롭 카디건", "Cropped Cardigan"]], [40, 170], [M.cashmere, M.wool]),
      leaf("dresses", "원피스", "Dresses", "dress", "apparel", [["슬립 드레스", "Slip Dress"], ["셔츠 드레스", "Shirt Dress"], ["니트 드레스", "Knit Dress"]], [60, 260], [M.silk, M.cotton, M.wool]),
      leaf("skirts", "스커트", "Skirts", "skirt", "bottom", [["플리츠 스커트", "Pleated Skirt"], ["미디 스커트", "Midi Skirt"]], [35, 140], [M.wool, M.silk, M.cotton]),
      commonClothing.pants, commonClothing.denim, commonClothing.jackets, commonClothing.coats, commonClothing.padding, commonClothing.training,
    ],
  },
  {
    slug: "bags", name: "가방", name_en: "Bags", group: "bags",
    leaves: [
      leaf("handbags", "핸드백", "Handbags", "handbag", "one", [["탑핸들 백", "Top Handle Bag"], ["레이디 백", "Lady Bag"]], [150, 520], [M.calfskin]),
      leaf("shoulder", "숄더백", "Shoulder Bags", "shoulder", "one", [["체인 숄더백", "Chain Shoulder Bag"], ["호보 백", "Hobo Bag"]], [120, 450], [M.calfskin, M.suede]),
      leaf("crossbody", "크로스백", "Crossbody Bags", "cross", "one", [["카메라 백", "Camera Bag"], ["새들 백", "Saddle Bag"]], [90, 320], [M.calfskin]),
      leaf("tote", "토트백", "Tote Bags", "tote", "one", [["쇼퍼 토트", "Shopper Tote"], ["캔버스 토트", "Canvas Tote"]], [80, 320], [M.calfskin, M.canvas]),
      leaf("mini", "미니백", "Mini Bags", "mini", "one", [["마이크로 백", "Micro Bag"], ["미니 백", "Mini Bag"]], [70, 260], [M.calfskin]),
      leaf("bucket", "버킷백", "Bucket Bags", "bucket", "one", [["버킷 백", "Bucket Bag"]], [90, 300], [M.calfskin, M.suede]),
      leaf("clutch", "클러치", "Clutches", "clutch", "one", [["이브닝 클러치", "Evening Clutch"], ["파우치", "Pouch"]], [50, 180], [M.calfskin, M.silk]),
      leaf("backpacks", "백팩", "Backpacks", "backpack", "one", [["미니 백팩", "Mini Backpack"]], [80, 280], [M.calfskin, M.nylon]),
      leaf("travel", "여행용 가방", "Travel Bags", "travel", "one", [["위크엔더 백", "Weekender Bag"]], [120, 400], [M.calfskin, M.canvas]),
    ],
  },
  {
    slug: "shoes", name: "신발", name_en: "Shoes", group: "shoes",
    leaves: [
      leaf("sneakers", "스니커즈", "Sneakers", "sneaker", "shoes", [["로우탑 스니커즈", "Low-Top Sneakers"], ["플랫폼 스니커즈", "Platform Sneakers"]], [45, 140], [M.calfskin, M.suede, M.canvas]),
      leaf("flats", "플랫슈즈", "Flats", "flat", "shoes", [["발레 플랫", "Ballet Flats"], ["메리제인", "Mary Janes"]], [45, 140], [M.calfskin]),
      leaf("loafers", "로퍼", "Loafers", "loafer", "shoes", [["체인 로퍼", "Chain Loafers"], ["페니 로퍼", "Penny Loafers"]], [60, 170], [M.calfskin]),
      leaf("heels", "하이힐", "Heels", "heel", "shoes", [["스트랩 힐", "Strappy Heels"], ["슬링백 힐", "Slingback Heels"]], [60, 190], [M.calfskin, M.silk]),
      leaf("pumps", "펌프스", "Pumps", "pump", "shoes", [["포인티드 펌프스", "Pointed Pumps"]], [60, 170], [M.calfskin, M.suede]),
      leaf("boots", "부츠", "Boots", "boot", "shoes", [["앵클 부츠", "Ankle Boots"], ["니하이 부츠", "Knee-High Boots"]], [80, 260], [M.calfskin, M.suede]),
      leaf("sandals", "샌들", "Sandals", "sandal", "shoes", [["스트랩 샌들", "Strap Sandals"]], [35, 120], [M.calfskin]),
      leaf("slippers", "슬리퍼", "Slides", "slide", "shoes", [["뮬", "Mules"], ["슬라이드", "Slides"]], [25, 90], [M.calfskin, M.suede]),
    ],
  },
  {
    slug: "accessories", name: "액세서리", name_en: "Accessories", group: "accessories",
    leaves: [
      leaf("wallets", "지갑", "Wallets", "wallet", "one", [["체인 지갑", "Chain Wallet"], ["장지갑", "Long Wallet"]], [30, 120], [M.calfskin]),
      leaf("card-wallets", "카드지갑", "Card Holders", "cardholder", "one", [["카드 홀더", "Card Holder"]], [15, 50], [M.calfskin]),
      leaf("belts", "벨트", "Belts", "belt", "belt", [["슬림 레더 벨트", "Slim Leather Belt"]], [25, 80], [M.calfskin]),
      leaf("hats", "모자", "Hats", "cap", "one", [["버킷햇", "Bucket Hat"], ["볼캡", "Baseball Cap"]], [15, 50], [M.cotton, M.wool]),
      leaf("sunglasses", "선글라스", "Sunglasses", "sunglasses", "one", [["캣아이 선글라스", "Cat-Eye Sunglasses"], ["오버사이즈 선글라스", "Oversized Sunglasses"]], [30, 80], [M.acetate]),
      leaf("scarves", "스카프", "Scarves", "scarf", "one", [["실크 스카프", "Silk Scarf"], ["캐시미어 숄", "Cashmere Shawl"]], [20, 110], [M.silk, M.cashmere]),
      leaf("necklaces", "목걸이", "Necklaces", "necklace", "one", [["펜던트 네크리스", "Pendant Necklace"], ["체인 네크리스", "Chain Necklace"]], [30, 180], [M.silver, M.gold]),
      leaf("earrings", "귀걸이", "Earrings", "earring", "one", [["후프 이어링", "Hoop Earrings"], ["드롭 이어링", "Drop Earrings"]], [20, 120], [M.silver, M.gold]),
      leaf("bracelets", "팔찌", "Bracelets", "bracelet", "one", [["체인 브레이슬릿", "Chain Bracelet"], ["뱅글", "Bangle"]], [25, 150], [M.silver, M.gold]),
      leaf("rings", "반지", "Rings", "ring", "ring", [["볼드 링", "Bold Ring"], ["레이어드 링", "Stacking Ring"]], [20, 110], [M.silver, M.gold]),
      leaf("watches", "시계", "Watches", "watch", "one", [["쿼츠 워치", "Quartz Watch"], ["브레이슬릿 워치", "Bracelet Watch"]], [120, 800], [M.metal, M.leather]),
      leaf("hair", "헤어 액세서리", "Hair Accessories", "hairclip", "one", [["헤어 클립", "Hair Clip"], ["헤어 밴드", "Headband"]], [10, 45], [M.acetate, M.silk]),
    ],
  },
];

/* ───────── 평탄화 → Category[] ───────── */
export const categories: Category[] = [];
export const leafMeta = new Map<string, LeafMeta>(); // key: category id

function build(gender: Gender, genderName: string, genderEn: string, tree: typeof MEN_TREE, order: number) {
  const rootId = `cat_${gender}`;
  categories.push({
    id: rootId, parent_id: null, slug: gender, path: gender, name: genderName, name_en: genderEn,
    depth: 0, gender, group: null, display_order: order, is_active: true,
  });
  tree.forEach((g, gi) => {
    const gid = `${rootId}_${g.slug}`;
    categories.push({
      id: gid, parent_id: rootId, slug: g.slug, path: `${gender}/${g.slug}`, name: g.name, name_en: g.name_en,
      depth: 1, gender, group: g.group, display_order: gi, is_active: true,
    });
    g.leaves.forEach((l, li) => {
      const lid = `${gid}_${l.slug}`;
      categories.push({
        id: lid, parent_id: gid, slug: l.slug, path: `${gender}/${g.slug}/${l.slug}`, name: l.name, name_en: l.name_en,
        depth: 2, gender, group: g.group, display_order: li, is_active: true,
      });
      leafMeta.set(lid, l.meta);
    });
  });
}

build("men", "남성", "MEN", MEN_TREE, 0);
build("women", "여성", "WOMEN", WOMEN_TREE, 1);

export { GENDER_LABELS, GROUP_LABELS } from "@/lib/constants";
