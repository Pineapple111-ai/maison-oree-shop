"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { DevNotice } from "@/components/ui/misc";
import { formatPhone } from "@/lib/format";

export function InquiryForm() {
  const [phone, setPhone] = useState("");
  const [done, setDone] = useState(false);
  if (done) return <DevNotice>문의가 접수된 것처럼 표시됩니다. 데이터베이스 연동 후 실제로 저장되고 답변 알림이 발송됩니다.</DevNotice>;
  return (
    <form className="max-w-2xl space-y-4" onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="문의 유형" required>
          <Select required defaultValue="">
            <option value="" disabled>선택해 주세요</option>
            <option>주문/결제</option><option>배송</option><option>교환/반품</option><option>상품</option><option>회원</option><option>기타</option>
          </Select>
        </Field>
        <Field label="주문번호" hint="해당 시 입력"><Input /></Field>
        <Field label="이름" required><Input required /></Field>
        <Field label="휴대폰" required><Input required inputMode="numeric" placeholder="010-0000-0000" value={phone} onChange={(e) => setPhone(formatPhone(e.target.value))} /></Field>
      </div>
      <Field label="제목" required><Input required maxLength={80} /></Field>
      <Field label="내용" required><Textarea required maxLength={2000} className="min-h-48" /></Field>
      <Checkbox required label={<span className="text-[13px]">[필수] 문의 답변을 위한 개인정보 수집·이용에 동의합니다.</span>} />
      <Button type="submit" size="lg">문의 등록</Button>
    </form>
  );
}
