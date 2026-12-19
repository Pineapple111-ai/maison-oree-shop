import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseAuthReady } from "@/lib/supabase/env";

export type AdminRole = "owner" | "manager" | "agent";
export type Admin = { auth_user_id: string; email: string; display_name: string; role: AdminRole };

/** 로그인 + 활성 관리자면 정보 반환, 아니면 null (요청당 1회) */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  if (!isSupabaseAuthReady) return null;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("admin_profiles")
    .select("auth_user_id, display_name, role, is_active")
    .eq("auth_user_id", user.id)
    .maybeSingle();
  if (!data || !data.is_active) return null;
  return { auth_user_id: data.auth_user_id, email: user.email ?? "", display_name: data.display_name, role: data.role as AdminRole };
});

/** 관리자 화면용: 권한 없으면 로그인 화면으로 */
export async function requireAdmin(roles?: AdminRole[]): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  if (roles && !roles.includes(admin.role)) redirect("/admin");
  return admin;
}
