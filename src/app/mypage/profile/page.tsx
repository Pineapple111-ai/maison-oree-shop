import type { Metadata } from "next";
import { account } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";

export const metadata: Metadata = { title: "회원정보 수정" };

export default async function ProfilePage() {
  const user = await account.getCurrentUser();
  if (!user) return null;
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">회원정보 수정</h1>
      <form className="max-w-md space-y-4">
        <Field label="이메일"><Input defaultValue={user.email} disabled /></Field>
        <Field label="이름"><Input defaultValue={user.name} /></Field>
        <Field label="휴대폰"><Input defaultValue={user.phone} inputMode="numeric" /></Field>
        <Field label="새 비밀번호"><Input type="password" autoComplete="new-password" /></Field>
        <Button type="button" disabled block title="인증 연동 후 사용 가능">저장 (인증 연동 후 사용 가능)</Button>
      </form>
    </>
  );
}
