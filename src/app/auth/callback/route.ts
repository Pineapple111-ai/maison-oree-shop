import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/auth/customer";

/**
 * 이메일 링크(가입 인증·비밀번호 재설정)가 돌아오는 곳.
 * ?code= (기본 PKCE 방식) 또는 ?token_hash=&type= (메일 템플릿을 바꾼 경우) 둘 다 처리합니다.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const next = safeNext(url.searchParams.get("next"));
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const supabase = await createClient();

  let ok = false;
  if (code) ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  else if (tokenHash && type) ok = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error;

  const to = url.clone();
  to.search = "";
  if (ok) {
    const [path, query] = next.split("?");
    to.pathname = path;
    if (query) to.search = `?${query}`;
  } else if (next.startsWith("/reset-password")) {
    to.pathname = "/find-password";
    to.searchParams.set("expired", "1");
  } else if (code) {
    // 다른 기기·브라우저에서 인증 링크를 연 경우: 인증 자체는 끝났으므로 로그인 안내
    to.pathname = "/login";
    to.searchParams.set("verified", "1");
  } else {
    // 만료되었거나 이미 사용한 링크
    to.pathname = "/login";
    to.searchParams.set("link_error", "1");
  }
  return NextResponse.redirect(to);
}
