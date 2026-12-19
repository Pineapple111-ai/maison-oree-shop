import type { Metadata } from "next";
import { SignupForm } from "@/components/account/auth-forms";

export const metadata: Metadata = { title: "회원가입", robots: { index: false } };

export default function Page() {
  return (
    <div className="container-x max-w-md py-12 md:py-20">
      <p className="eyebrow text-center">JOIN</p>
      <h1 className="mt-2 mb-10 text-center text-2xl font-semibold">회원가입</h1>
      <SignupForm />
    </div>
  );
}
