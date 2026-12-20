import type { Metadata } from "next";
import { adminDb } from "@/lib/admin/db";
import { Card, PageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "회원" };

export default async function MembersPage() {
  const { db } = await adminDb();
  const { count } = await db.from("orders").select("id", { count: "exact", head: true }).is("user_id", null);
  return (
    <>
      <PageHeader title="회원" />
      <Card title="회원 가입 기능 연결 전입니다">
        <p className="text-[13px] leading-relaxed text-charcoal">
          지금 쇼핑몰의 로그인·회원가입 화면은 모양만 있고 실제 가입은 되지 않습니다. 회원 기능(가입·로그인·적립금·등급)을 연결하면 이 화면에서 회원 목록, 등급, 적립금을 관리할 수 있습니다.
        </p>
        <p className="mt-3 text-[13px] text-warmgrey">현재 비회원 주문: {(count ?? 0).toLocaleString()}건</p>
      </Card>
    </>
  );
}
