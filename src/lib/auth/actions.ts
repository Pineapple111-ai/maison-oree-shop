"use server";

/**
 * 인증 서버 액션 (개발용 스텁).
 * Supabase Auth 연동 시 이 파일 내부만 교체합니다:
 *   const supabase = await createServerClient(); await supabase.auth.signInWithPassword({ email, password })
 * 화면(폼)은 그대로 유지됩니다.
 */
export type AuthResult = { ok: true; message: string } | { ok: false; error: string };

const DEV = "개발 단계: 실제 인증이 연동되지 않았습니다. 마이페이지는 개발용 샘플 회원으로 표시됩니다.";

export async function signInAction(form: { email: string; password: string }): Promise<AuthResult> {
  if (!/^\S+@\S+\.\S+$/.test(form.email) || form.password.length < 8) return { ok: false, error: "이메일과 비밀번호(8자 이상)를 확인해 주세요." };
  return { ok: true, message: DEV };
}

export async function signUpAction(form: { email: string; password: string; name: string; phone: string; agreeTerms: boolean; agreePrivacy: boolean }): Promise<AuthResult> {
  if (!form.agreeTerms || !form.agreePrivacy) return { ok: false, error: "필수 약관에 동의해 주세요." };
  if (!/^\S+@\S+\.\S+$/.test(form.email)) return { ok: false, error: "이메일 형식을 확인해 주세요." };
  if (form.password.length < 8) return { ok: false, error: "비밀번호는 8자 이상이어야 합니다." };
  if (!/^01[016789]-\d{3,4}-\d{4}$/.test(form.phone)) return { ok: false, error: "휴대폰 번호를 확인해 주세요." };
  return { ok: true, message: DEV };
}

export async function resetPasswordAction(form: { email: string }): Promise<AuthResult> {
  if (!/^\S+@\S+\.\S+$/.test(form.email)) return { ok: false, error: "이메일 형식을 확인해 주세요." };
  return { ok: true, message: "개발 단계: 비밀번호 재설정 메일은 발송되지 않습니다." };
}
