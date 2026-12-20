/** Supabase 연결 정보 (환경변수가 없으면 Mock 데이터로 동작) */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** 관리자 로그인이 가능한 상태인지 (URL + 공개 키) */
export const isSupabaseAuthReady = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);

/** Storage 공개 이미지 주소 */
export function storagePublicUrl(path: string): string {
  return `${SUPABASE_URL}/storage/v1/object/public/shop/${path}`;
}
