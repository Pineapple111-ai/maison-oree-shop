"use server";

/**
 * 고객 인증 서버 액션 (Supabase Auth, 이메일 + 비밀번호).
 */
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseAuthReady } from "@/lib/supabase/env";
import { absoluteUrl } from "@/lib/site";
import { safeNext } from "./customer";

export type AuthResult = { ok: true; message: string } | { ok: false; error: string };

const EMAIL_RE = /^\S+@\S+\.\S+$/;
const NOT_READY: AuthResult = { ok: false, error: "지금은 로그인 기능을 사용할 수 없습니다. 잠시 후 다시 시도해 주세요." };

function authErrorMessage(message: string, fallback: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "이메일 또는 비밀번호가 올바르지 않습니다.";
  if (m.includes("email not confirmed")) return "이메일 인증이 아직 완료되지 않았습니다. 가입 시 받은 메일의 링크를 눌러 주세요.";
  if (m.includes("already registered") || m.includes("already been registered")) return "이미 가입된 이메일입니다. 로그인하거나 비밀번호 찾기를 이용해 주세요.";
  if (m.includes("rate limit") || m.includes("too many")) return "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.";
  if (m.includes("password") && (m.includes("weak") || m.includes("at least") || m.includes("characters"))) return "비밀번호가 너무 단순합니다. 8자 이상, 영문·숫자를 섞어 주세요.";
  if (m.includes("same") && m.includes("password")) return "이전과 다른 비밀번호를 입력해 주세요.";
  return fallback;
}

export async function signInAction(form: { email: string; password: string; next?: string }): Promise<AuthResult> {
  if (!isSupabaseAuthReady) return NOT_READY;
  const email = form.email.trim().toLowerCase();
  if (!EMAIL_RE.test(email) || !form.password) return { ok: false, error: "이메일과 비밀번호를 확인해 주세요." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password: form.password });
  if (error) return { ok: false, error: authErrorMessage(error.message, "로그인에 실패했습니다. 잠시 후 다시 시도해 주세요.") };
  redirect(safeNext(form.next));
}

export async function signUpAction(form: { email: string; password: string; name: string; phone: string; agreeTerms: boolean; agreePrivacy: boolean; agreeMarketing: boolean }): Promise<AuthResult> {
  if (!isSupabaseAuthReady) return NOT_READY;
  if (!form.agreeTerms || !form.agreePrivacy) return { ok: false, error: "필수 약관에 동의해 주세요." };
  const email = form.email.trim().toLowerCase();
  const name = form.name.trim();
  if (!EMAIL_RE.test(email)) return { ok: false, error: "이메일 형식을 확인해 주세요." };
  if (form.password.length < 8) return { ok: false, error: "비밀번호는 8자 이상이어야 합니다." };
  if (!name) return { ok: false, error: "이름을 입력해 주세요." };
  if (!/^01[016789]-\d{3,4}-\d{4}$/.test(form.phone)) return { ok: false, error: "휴대폰 번호를 확인해 주세요." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password: form.password,
    options: {
      emailRedirectTo: absoluteUrl("/auth/callback?next=/mypage"),
      data: { signup_source: "shop", name, phone: form.phone, marketing: form.agreeMarketing },
    },
  });
  if (error) return { ok: false, error: authErrorMessage(error.message, "가입 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.") };
  // 이메일 인증을 쓰는 경우, 이미 가입된 이메일이면 identities 가 비어 있는 사용자가 돌아옵니다.
  if (data.user && data.user.identities?.length === 0) return { ok: false, error: "이미 가입된 이메일입니다. 로그인하거나 비밀번호 찾기를 이용해 주세요." };
  if (data.session) redirect("/mypage?welcome=1");
  return { ok: true, message: `${email} 으로 인증 메일을 보냈습니다. 메일의 링크를 누르면 가입이 완료됩니다. (메일이 보이지 않으면 스팸함도 확인해 주세요.)` };
}

export async function resetPasswordAction(form: { email: string }): Promise<AuthResult> {
  if (!isSupabaseAuthReady) return NOT_READY;
  const email = form.email.trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { ok: false, error: "이메일 형식을 확인해 주세요." };
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: absoluteUrl("/auth/callback?next=/reset-password") });
  if (error && /rate limit|too many/i.test(error.message)) return { ok: false, error: "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요." };
  // 가입 여부를 알려주지 않도록 항상 같은 안내를 보여줍니다.
  return { ok: true, message: "가입된 이메일이라면 비밀번호 재설정 메일이 발송됩니다. 메일의 링크는 지금 이 브라우저에서 열어 주세요." };
}

export async function updatePasswordAction(form: { password: string }): Promise<AuthResult> {
  if (!isSupabaseAuthReady) return NOT_READY;
  if (form.password.length < 8) return { ok: false, error: "비밀번호는 8자 이상이어야 합니다." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "링크가 만료되었습니다. 비밀번호 찾기를 다시 진행해 주세요." };
  const { error } = await supabase.auth.updateUser({ password: form.password });
  if (error) return { ok: false, error: authErrorMessage(error.message, "비밀번호 변경에 실패했습니다. 잠시 후 다시 시도해 주세요.") };
  return { ok: true, message: "비밀번호를 변경했습니다." };
}

export async function signOutAction() {
  if (isSupabaseAuthReady) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}
