# LUXE SHOP(럭스샵) — 프리미엄 패션 편집숍 (프론트엔드)

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · shadcn 스타일 컴포넌트(Radix) · Zustand · pnpm · Netlify 배포 (`netlify.toml`)

운영 주소: https://luxe-shop01.netlify.app (관리자: /admin). 사이트 주소가 바뀌면 Netlify 환경변수 `NEXT_PUBLIC_SITE_URL`을 새 주소로 바꾸거나 비워 두고 다시 배포하세요. 비워 두면 Netlify 기본 주소를 자동으로 씁니다.

설계 문서(레퍼런스 분석, 사이트맵, 폴더 구조, 디자인 시스템, 데이터 모델, 단계별 계획): **[docs/PLAN.md](docs/PLAN.md)**

## 실행

```bash
pnpm install
cp .env.example .env.local
pnpm dev          # http://localhost:3000
pnpm build        # 프로덕션 빌드
pnpm typecheck    # 타입 검사
pnpm lint
pnpm images       # 샘플 이미지 재생성 (scripts/generate-images.ts)
```

## 구조 요약

- 화면은 `@/lib/data` (catalog / content / account / orders) 만 사용합니다.
- 현재 구현은 `src/lib/data/mock/*` (Mock). Supabase 연동 시 `src/lib/data/supabase/*`에 같은 인터페이스(`repositories.ts`)를 구현하고 `DATA_SOURCE=supabase`로 전환합니다.
- DB 테이블 타입: `src/types/models.ts` / 화면용 조회 타입: `src/types/view.ts`
- 상품 목록의 필터·정렬·페이지는 URL 쿼리(`?gender=women&brand=a,b&color=black&price_min=...&sort=price_asc&page=2`)와 연동됩니다.
- 장바구니·찜·최근 본 상품·최근 검색어는 Zustand + localStorage (로그인 연동 시 서버 동기화).

## 개발용으로 남겨둔 부분

| 기능 | 현재 | 연동 시 |
|---|---|---|
| 로그인/회원가입 | `src/lib/auth/actions.ts` 스텁 + 화면 | Supabase Auth |
| 마이페이지 | 샘플 회원(`mockUser`) | 세션 사용자 |
| 주문 | 서버에서 금액 재계산 후 `pending_payment` 주문 요청만 생성 | 결제사 승인 + 서버 검증 후 `paid` |
| 문의/리뷰 작성 | 화면만 | inquiries / reviews 테이블 |
| 주소 검색, 배송 조회 | 수동 입력 | 우편번호·택배 API |

입점 브랜드는 실제 브랜드명(텍스트)만 사용합니다. 로고·모노그램·브랜드 공식 이미지는 사용 권한 확보 전까지 넣지 않습니다. 상품은 모두 `is_sample` 샘플이며(상품명 [샘플], SAMPLE 배지, 검색엔진 noindex·사이트맵 제외) 실제 상품 등록 시 교체합니다.

## Netlify 배포

1. Netlify → Add new project → Import from GitHub → 이 저장소 선택 (빌드 설정은 `netlify.toml`이 자동 적용)
2. Environment variables 에 `NEXT_PUBLIC_SITE_URL` = 실제 주소 추가
3. 새 프로젝트는 Production visibility 를 Public 으로 변경
