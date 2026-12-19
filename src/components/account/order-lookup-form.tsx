"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { DevNotice } from "@/components/ui/misc";
import { formatPhone } from "@/lib/format";

export function OrderLookupForm() {
  const router = useRouter();
  const [no, setNo] = useState("");
  const [phone, setPhone] = useState("");
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/mypage/orders/${encodeURIComponent(no.trim())}`);
      }}
    >
      <Field label="주문번호" hint="예: 261212-014"><Input required value={no} onChange={(e) => setNo(e.target.value)} /></Field>
      <Field label="주문자 휴대폰"><Input required inputMode="numeric" placeholder="010-0000-0000" value={phone} onChange={(e) => setPhone(formatPhone(e.target.value))} /></Field>
      <DevNotice>DB 연동 후에는 주문번호와 휴대폰 번호가 모두 일치해야 조회됩니다. 현재는 주문번호만 확인합니다.</DevNotice>
      <Button type="submit" size="lg" block>조회하기</Button>
    </form>
  );
}
