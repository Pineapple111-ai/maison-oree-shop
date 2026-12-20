import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth/admin";
import { isSupabaseAuthReady } from "@/lib/supabase/env";
import { adminSignIn } from "@/lib/admin/auth-actions";
import { AdminForm, SubmitButton } from "@/components/admin/admin-form";
import { inputCls } from "@/components/admin/ui";

export const metadata: Metadata = { title: "로그인" };

export default async function AdminLoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <div className="w-full max-w-sm border border-line bg-white p-6 md:p-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/brand/logo-black.svg" alt="LUXE SHOP" className="h-6 w-auto" />
        <h1 className="mt-1 text-xl font-semibold">관리자 로그인</h1>
        {!isSupabaseAuthReady ? (
          <p className="mt-6 text-[14px] leading-relaxed text-sale">
            아직 Supabase 연결 설정이 없습니다. Netlify 환경변수에 NEXT_PUBLIC_SUPABASE_URL 과 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY 를 넣고 다시 배포해 주세요.
          </p>
        ) : (
          <AdminForm action={adminSignIn} className="mt-6 space-y-3">
            <input name="email" type="email" autoComplete="username" placeholder="이메일" className={inputCls + " h-11"} required />
            <input name="password" type="password" autoComplete="current-password" placeholder="비밀번호" className={inputCls + " h-11"} required />
            <SubmitButton className="h-11 w-full">로그인</SubmitButton>
          </AdminForm>
        )}
      </div>
    </div>
  );
}
