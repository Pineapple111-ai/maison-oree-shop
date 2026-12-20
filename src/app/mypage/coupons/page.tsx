import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/misc";

export const metadata: Metadata = { title: "쿠폰 · 적립금" };

export default function CouponsPage() {
  return (
    <>
      <h1 className="mb-6 text-xl font-semibold">쿠폰 · 적립금</h1>
      <EmptyState title="보유한 쿠폰이 없습니다." description="쿠폰·적립금 혜택은 준비 중입니다." />
    </>
  );
}
