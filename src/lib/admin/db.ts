import "server-only";
import { requireAdmin, type AdminRole } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

/** 관리자 확인 후 로그인 세션 DB 클라이언트(RLS: 관리자만 허용)를 돌려줍니다 */
export async function adminDb(roles?: AdminRole[]) {
  const admin = await requireAdmin(roles);
  const db = await createClient();
  return { admin, db };
}
