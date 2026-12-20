# 관리자 페이지

주소: `/admin` (로그인: `/admin/login`)

## 구성
- 로그인: Supabase Auth (이메일·비밀번호). `admin_profiles` 에 등록된 활성 계정만 들어올 수 있습니다.
- 권한: `owner`(대표) / `manager` / `agent`. 삭제·사이트 설정은 owner·manager, 샘플 데이터 불러오기는 owner.
- 화면: 대시보드, 상품(등록·수정·CSV 일괄), 브랜드(노출 순서), 카테고리, 배너, 메인 화면 구성, 기획전, 주문, 회원(연결 전), 리뷰, 문의, 공지·FAQ, 사이트 설정.
- 이미지: Supabase Storage `shop` 버킷 (공개 읽기, 관리자만 업로드).
- 저장하면 `revalidateTag("shop")` 로 쇼핑몰 캐시를 비워 바로 반영됩니다.

## 데이터 소스
- `src/lib/data/index.ts`: `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SECRET_KEY` 가 있으면 DB, 없으면 Mock.
- DB 구현: `src/lib/data/supabase/` (테이블을 읽어 `core/catalog.ts` 의 메모리 인덱스로 조회 — Mock 과 같은 로직).
- 스키마: `supabase/migrations/0001_shop_schema.sql`

## 환경변수 (Netlify)
| 이름 | 용도 |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...` (관리자 로그인) |
| `SUPABASE_SECRET_KEY` | `sb_secret_...` 서버 전용 — 쇼핑몰이 DB를 읽고 주문을 저장 |

## 관리자 계정 추가
1. Supabase → Authentication → Users → Add user → Create new user (Auto Confirm 체크)
2. SQL Editor:
```sql
insert into public.admin_profiles (auth_user_id, display_name, role)
select id, '대표', 'owner' from auth.users where email = '관리자_이메일';
```
