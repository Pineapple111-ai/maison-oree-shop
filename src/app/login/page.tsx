import type { Metadata } from "next";
import { LoginForm } from "@/components/account/auth-forms";

export const metadata: Metadata = { title: "로그인", robots: { index: false } };

export default function Page() {
  return (
    <div className="container-x max-w-md py-12 md:py-20">
      <p className="eyebrow text-center">LOGIN</p>
      <h1 className="mt-2 mb-10 text-center text-2xl font-semibold">로그인</h1>
      <LoginForm />
    </div>
  );
}
