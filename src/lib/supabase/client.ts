"use client";
import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./env";

/** 브라우저용 (관리자 이미지 업로드). 로그인 세션 쿠키를 사용하며 RLS로 관리자만 업로드됩니다. */
export function createClient() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
}
