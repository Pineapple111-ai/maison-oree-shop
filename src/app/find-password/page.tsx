import type { Metadata } from "next";
import { FindPasswordForm } from "@/components/account/auth-forms";

export const metadata: Metadata = { title: "비밀번호 찾기", robots: { index: false } };

export default function Page() {
  return (
    <div className="container-x max-w-md py-12 md:py-20">
      <p className="eyebrow text-center">PASSWORD</p>
      <h1 className="mt-2 mb-10 text-center text-2xl font-semibold">비밀번호 찾기</h1>
      <FindPasswordForm />
    </div>
  );
}
