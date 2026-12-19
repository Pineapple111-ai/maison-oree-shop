import type { Metadata } from "next";
import { content } from "@/lib/data";
import { CsNav } from "@/components/cs/cs-nav";
import { DevNotice } from "@/components/ui/misc";

export const metadata: Metadata = { title: "개인정보처리방침", alternates: { canonical: "/privacy" } };

export default async function PrivacyPage() {
  const s = await content.getSiteSettings();
  return (
    <div className="container-x py-8 md:py-12 lg:grid lg:grid-cols-[200px_1fr] lg:gap-16">
      <CsNav />
      <article className="max-w-3xl text-sm leading-7 text-charcoal">
        <h1 className="mb-6 text-xl font-semibold text-ink">개인정보처리방침</h1>
        <DevNotice className="mb-6">아래는 구조 확인용 초안입니다. 실제 수집 항목에 맞게 작성하고 오픈 전 전문가 검토를 받아 주세요.</DevNotice>
        <h2 className="mt-6 font-semibold text-ink">1. 수집하는 개인정보 항목</h2>
        <p>회원가입: 이메일, 비밀번호, 이름, 휴대폰 번호 / 주문: 받는 분 이름, 연락처, 배송지 주소</p>
        <h2 className="mt-6 font-semibold text-ink">2. 수집 및 이용 목적</h2>
        <p>회원 식별, 주문·배송 처리, 고객 상담, 법령상 의무 이행</p>
        <h2 className="mt-6 font-semibold text-ink">3. 보유 및 이용 기간</h2>
        <p>회원 탈퇴 시 지체 없이 파기합니다. 단, 「전자상거래법」에 따라 계약·청약철회 기록 5년, 대금결제 기록 5년, 소비자 불만 처리 기록 3년간 보관합니다.</p>
        <h2 className="mt-6 font-semibold text-ink">4. 개인정보 보호책임자</h2>
        <p>{s.business.privacy_officer} · {s.cs.email}</p>
      </article>
    </div>
  );
}
