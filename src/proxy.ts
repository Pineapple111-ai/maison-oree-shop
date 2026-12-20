import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * 로그인 세션 갱신 + 비로그인 1차 차단.
 * - /admin: 관리자 로그인 화면으로 (실제 권한은 각 화면에서 requireAdmin 으로 다시 확인)
 * - /mypage: 고객 로그인 화면으로
 * - 그 밖의 회원 관련 경로: 세션만 갱신
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const path = request.nextUrl.pathname;
  const isAdmin = path.startsWith("/admin");
  const isMypage = path.startsWith("/mypage");

  const redirectTo = (pathname: string, next?: string) => {
    const to = request.nextUrl.clone();
    to.pathname = pathname;
    to.search = "";
    if (next) to.searchParams.set("next", next);
    const r = NextResponse.redirect(to);
    response.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };

  let user = null;
  if (url && key) {
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    user = (await supabase.auth.getUser()).data.user;
  }

  if (isAdmin) {
    if (!user && path !== "/admin/login") return redirectTo("/admin/login");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  if (isMypage && !user) return redirectTo("/login", path + request.nextUrl.search);

  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/mypage/:path*", "/login", "/signup", "/reset-password", "/checkout", "/order/:path*", "/order-lookup/:path*"],
};
