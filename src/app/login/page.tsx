import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm, Notice } from "@/components/account/auth-forms";
import { getAuthUser, safeNext } from "@/lib/auth/customer";

export const metadata: Metadata = { title: "로그인", robots: { index: false } };

export default async function Page({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await getAuthUser()) redirect(next);
  return (
    <div className="container-x max-w-md py-12 md:py-20">
      <p className="eyebrow text-center">LOGIN</p>
      <h1 className="mt-2 mb-10 text-center text-2xl font-semibold">로그인</h1>
      {sp.verified && <div className="mb-6"><Notice>이메일 인증이 완료되었습니다. 로그인해 주세요.</Notice></div>}
      {sp.link_error && <div className="mb-6"><Notice>링크가 만료되었거나 이미 사용되었습니다. 이미 인증하셨다면 로그인해 주세요.</Notice></div>}
      <LoginForm next={next} />
    </div>
  );
}
