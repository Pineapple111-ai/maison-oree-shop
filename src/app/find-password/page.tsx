import type { Metadata } from "next";
import { FindPasswordForm, Notice } from "@/components/account/auth-forms";

export const metadata: Metadata = { title: "비밀번호 찾기", robots: { index: false } };

export default async function Page({ searchParams }: PageProps<"/find-password">) {
  const { expired } = await searchParams;
  return (
    <div className="container-x max-w-md py-12 md:py-20">
      <p className="eyebrow text-center">PASSWORD</p>
      <h1 className="mt-2 mb-10 text-center text-2xl font-semibold">비밀번호 찾기</h1>
      {expired && <div className="mb-6"><Notice>재설정 링크가 만료되었거나 다른 브라우저에서 열렸습니다. 아래에서 메일을 다시 받아, 이 브라우저에서 링크를 열어 주세요.</Notice></div>}
      <FindPasswordForm />
    </div>
  );
}
