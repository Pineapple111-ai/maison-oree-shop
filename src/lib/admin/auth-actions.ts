"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseAuthReady } from "@/lib/supabase/env";
import type { ActionState } from "./form";

export async function adminSignIn(_: ActionState, f: FormData): Promise<ActionState> {
  if (!isSupabaseAuthReady) return { ok: false, message: "Supabase 연결 설정(환경변수)이 아직 없습니다." };
  const email = String(f.get("email") ?? "").trim();
  const password = String(f.get("password") ?? "");
  if (!email || !password) return { ok: false, message: "이메일과 비밀번호를 입력해 주세요." };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { ok: false, message: "이메일 또는 비밀번호가 올바르지 않습니다." };
  const { data: profile } = await supabase.from("admin_profiles").select("is_active").eq("auth_user_id", data.user.id).maybeSingle();
  if (!profile?.is_active) {
    await supabase.auth.signOut();
    return { ok: false, message: "관리자 권한이 없는 계정입니다." };
  }
  redirect("/admin");
}

export async function adminSignOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
