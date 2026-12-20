import type { Metadata } from "next";
import Link from "next/link";
import { Notice, ResetPasswordForm } from "@/components/account/auth-forms";
import { Button } from "@/components/ui/button";
import { getAuthUser } from "@/lib/auth/customer";

export const metadata: Metadata = { title: "비밀번호 재설정", robots: { index: false } };

export default async function Page() {
  const user = await getAuthUser();
  return (
    <div className="container-x max-w-md py-12 md:py-20">
      <p className="eyebrow text-center">PASSWORD</p>
      <h1 className="mt-2 mb-10 text-center text-2xl font-semibold">비밀번호 재설정</h1>
      {user ? (
        <ResetPasswordForm />
      ) : (
        <div className="space-y-4">
          <Notice>링크가 만료되었습니다. 비밀번호 찾기를 다시 진행해 주세요.</Notice>
          <Button asChild size="lg" block><Link href="/find-password">비밀번호 찾기</Link></Button>
        </div>
      )}
    </div>
  );
}
