import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "./env";

const SECRET_KEY = process.env.SUPABASE_SECRET_KEY ?? "";

/** 쇼핑몰 화면이 DB를 읽을 수 있는 상태인지 (URL + 서버 전용 비밀 키) */
export const isSupabaseDataReady = Boolean(SUPABASE_URL && SECRET_KEY);

/** RLS 우회 클라이언트 — 서버 전용. 쇼핑몰 조회·주문 생성에만 사용합니다. */
export function createAdminClient() {
  if (!isSupabaseDataReady) throw new Error("SUPABASE_SECRET_KEY 환경변수가 없습니다.");
  return createClient(SUPABASE_URL, SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}
