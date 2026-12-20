import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { account } from "@/lib/data";
import { ProfileForm } from "@/components/account/my-forms";

export const metadata: Metadata = { title: "회원정보 수정" };

export default async function ProfilePage() {
  const user = await account.getCurrentUser();
  if (!user) redirect("/login?next=/mypage/profile");
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">회원정보 수정</h1>
      <ProfileForm user={user} />
    </>
  );
}
