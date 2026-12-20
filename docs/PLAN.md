# LUXE SHOP(럭스샵) — 프리미엄 패션 편집숍 프론트엔드 설계서

> 쇼핑몰 이름, 연락처, 운영시간 등은 모두 `site_settings` 데이터(`src/data/mock/settings.ts`)에서 바뀝니다. 코드 수정 없이 교체 가능합니다.

## 1. 레퍼런스 분석 (레이아웃·UX만 참고)

| 항목 | 관찰 | 이번 설계에 반영한 점 |
|---|---|---|
| 헤더 | 얇은 유틸리티 바(로그인/회원가입/장바구니) + 로고·검색 + 1단 메뉴 | 유틸리티 바 유지, 메뉴는 **메가 메뉴(3단)** 로 확장 |
| 메뉴 구조 | 성별(MAN/WOMAN) + 상품군(BAG/SHOES/ACC) 혼합, 1단 | 성별 트리(MEN/WOMEN) + 상품군 뷰(CLOTHING/BAGS/SHOES/ACCESSORIES) 둘 다 제공 |
| 메인 | 신상품 → 베스트 → 상품군 배너+그리드 → 포토리뷰 → 푸터 | 같은 흐름을 기반으로 섹션을 데이터(`homepage_sections`)로 관리 |
| 브랜드 탐색 | 상품 카드의 브랜드 태그 링크에만 의존, 전용 인덱스 약함 | **브랜드 전용 페이지**(인기/A–Z/가나다/검색/상품 수) 추가 |
| 상품 카드 | 이미지·브랜드·상품명·가격 | 할인율·색상 스와치·찜·뱃지(NEW/BEST/SALE/SOLD OUT) 추가 |
| 필터 | 홈에서 정렬/필터 없음 | 목록마다 복합 필터 + 정렬 + URL 동기화 |
| 푸터 | 카테고리, 고객센터 시간/채팅 링크, 사업자 정보 | 동일 구성, 모든 값은 설정 데이터 |

참고: 레퍼런스 3곳 중 1곳만 접근 가능했고(나머지는 접속 차단), 디자인·소스·상표·상품명은 전혀 가져오지 않았습니다. (2026-12-19 변경) 병행수입·정품 리셀 매장으로 확정되어 입점 브랜드는 실제 브랜드명 텍스트로 교체했습니다. 로고·브랜드 이미지는 미사용, 상품은 샘플 표시.

## 2. 사이트맵

```
/                         메인
/brands                   전체 브랜드 (인기 / A–Z / 가나다 / 검색)
/brands/[slug]            브랜드별 상품 (성별·상품군 필터)
/category/[...slug]       성별 카테고리 트리 (예: /category/women/bags/tote)
/shop/[group]             상품군 통합 (clothing / bags / shoes / accessories)
/collections/[slug]       new, best, recommended, sale, unisex, 시즌 컬렉션, 기획전
/products/[slug]          상품 상세
/search?q=                통합 검색
/wishlist                 찜 목록
/recent                   최근 본 상품
/cart → /checkout → /order/complete/[orderNo]
/order-lookup             비회원 주문조회
/login /signup /find-password
/mypage                   대시보드
  /orders, /orders/[id], /addresses, /profile, /inquiries, /reviews, /coupons, /qna
/cs                       고객센터 홈
  /notices, /notices/[id], /faq, /inquiry, /shipping, /returns
/terms /privacy
/sitemap.xml /robots.txt
```

## 3. 폴더 구조

```
src/
├─ app/                     라우트 (Server Component 우선)
│  ├─ api/search/suggest    자동완성 API (Route Handler)
│  ├─ sitemap.ts, robots.ts
├─ components/
│  ├─ ui/                   shadcn 스타일 기본 컴포넌트 (button, input, sheet, accordion …)
│  ├─ layout/               헤더, 메가 메뉴, 모바일 메뉴, 하단 탭바, 푸터
│  ├─ product/              상품 카드, 그리드, 갤러리, 구매 패널
│  ├─ listing/              필터, 정렬, 페이지네이션 (URL 동기화)
│  ├─ home/                 메인 섹션 렌더러
│  └─ …                     brand / search / cart / account / cs
├─ types/                   DB 테이블과 1:1 TypeScript 모델
├─ data/mock/               Mock 데이터 (브랜드, 카테고리, 상품 생성기, 배너, 섹션, 설정 …)
├─ lib/
│  ├─ data/                 ★ 데이터 접근 계층
│  │  ├─ repositories.ts    인터페이스 (ProductRepository 등)
│  │  ├─ mock/              Mock 구현
│  │  └─ index.ts           DATA_SOURCE 환경변수로 구현 선택 (추후 supabase/ 추가)
│  ├─ search/               검색 정규화·별칭·자동완성 로직
│  ├─ listing/              URL ↔ 필터 변환
│  └─ format.ts             금액·날짜·휴대폰 형식
├─ stores/                  Zustand (장바구니, 찜, 최근 본 상품, 최근 검색어)
public/images/              자체 제작 상품·배너 이미지 (scripts/generate-images.mjs)
```

**전환 원칙**: 화면 컴포넌트는 `@/lib/data`만 import 합니다. Supabase 연동 시 `lib/data/supabase/`에 같은 인터페이스를 구현하고 `DATA_SOURCE=supabase`로 바꾸면 UI는 그대로입니다.

## 4. 디자인 시스템

| 토큰 | 값 | 용도 |
|---|---|---|
| ink | #111111 | 텍스트, 주요 버튼 |
| white | #FFFFFF | 배경 |
| ivory | #F7F4EE | 섹션 배경, 이미지 배경 |
| charcoal | #3A3A3A | 보조 텍스트 |
| warmgrey | #8C857B / line #E6E1D8 | 캡션, 구분선 |
| champagne | #B49A6A | 포인트 (할인율, 활성 상태, 얇은 강조선) |
| sale | #9A3B2E | 할인가 강조 (절제된 레드 브라운) |

- 폰트: Pretendard(본문, 한글) / Jost(로고·섹션 타이틀·영문 포인트, 고딕 계열)
- 모서리: 0~2px. 카드 그림자 없음, 1px 라인으로 구분
- 여백: 4px 그리드, 섹션 간격 모바일 56px / PC 96px
- 모션: 150~200ms 색상/투명도 전환만. 이미지 호버 시 두 번째 이미지 교체
- 그리드: 모바일 2열 / 태블릿 3열 / PC 4열 / 1536px 이상 5열

## 5. 데이터 모델 (요약)

`src/types/`에 정의. 테이블명 = 타입명(snake_case 필드, DB와 1:1).

brands, brand_aliases, categories(parent_id 트리, depth 0~3), products, product_categories(다대다), product_images, product_options(색상/사이즈 축), product_variants(옵션 조합별 재고·가격), collections, collection_products(다대다), banners, homepage_sections, users, addresses, wishlists, carts, cart_items, orders, order_items, reviews, inquiries, notices, faqs, coupons, site_settings

- 주문: 프론트는 `status: 'pending_payment'`인 주문 **요청**만 생성. 결제 확정은 추후 서버(결제 API 웹훅)에서만.
- 가격은 주문 시 서버(데이터 계층)에서 다시 계산합니다. 장바구니의 가격은 표시용 스냅샷입니다.

## 6. 개발 단계

1. **기본 설계**: Next.js 16 + TS + Tailwind 4 + pnpm, 디자인 토큰, 타입, Mock 데이터(브랜드 34, 상품 240+), 이미지 생성 스크립트
2. **공통 UI**: 헤더/유틸 바/메가 메뉴, 모바일 드로어(성별 → 상품군 → 세부 / 브랜드 탭), 하단 탭바, 푸터, 상품 카드
3. **핵심 쇼핑**: 메인, 브랜드, 카테고리·상품군·컬렉션 목록, 상세, 검색(자동완성·별칭·초성 없는 한/영), 필터·정렬·페이지네이션
4. **고객 편의**: 찜, 최근 본 상품, 장바구니, 주문서, 주문 완료, 로그인/가입(개발용 표시), 마이페이지, 고객센터
5. **검수**: 반응형, SEO(메타데이터·OG·sitemap·robots·canonical·JSON-LD), 접근성, `pnpm build`·타입 검사
