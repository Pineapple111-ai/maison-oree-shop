"use client";

import { useState, useTransition } from "react";
import { createOneToOneInquiry, type InquiryResult } from "@/lib/inquiry/actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { formatPhone } from "@/lib/format";

export function InquiryForm() {
  const [phone, setPhone] = useState("");
  const [r, setR] = useState<InquiryResult | null>(null);
  const [pending, start] = useTransition();
  if (r?.ok) return <p role="status" className="max-w-2xl bg-ivory px-4 py-3 text-sm">{r.message}</p>;
  return (
    <form
      className="max-w-2xl space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const g = (k: string) => String(f.get(k) ?? "");
        start(async () => setR(await createOneToOneInquiry({ category: g("category"), orderNo: g("orderNo"), name: g("name"), phone, title: g("title"), body: g("body") })));
      }}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="문의 유형" required>
          <Select name="category" required defaultValue="">
            <option value="" disabled>선택해 주세요</option>
            <option>주문/결제</option><option>배송</option><option>교환/반품</option><option>상품</option><option>회원</option><option>기타</option>
          </Select>
        </Field>
        <Field label="주문번호" hint="해당 시 입력"><Input name="orderNo" /></Field>
        <Field label="이름" required><Input name="name" required /></Field>
        <Field label="휴대폰" required><Input required inputMode="numeric" placeholder="010-0000-0000" value={phone} onChange={(e) => setPhone(formatPhone(e.target.value))} /></Field>
      </div>
      <Field label="제목" required><Input name="title" required maxLength={80} /></Field>
      <Field label="내용" required><Textarea name="body" required maxLength={2000} className="min-h-48" /></Field>
      <Checkbox required label={<span className="text-[13px]">[필수] 문의 답변을 위한 개인정보 수집·이용에 동의합니다.</span>} />
      {r && !r.ok && <p role="alert" className="text-[13px] text-sale">{r.message}</p>}
      <Button type="submit" size="lg" disabled={pending}>{pending ? "등록 중…" : "문의 등록"}</Button>
    </form>
  );
}
