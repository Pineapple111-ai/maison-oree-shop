"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { DevNotice } from "@/components/ui/misc";
import { useUI } from "@/stores/ui";

/** 상품 문의 작성 — 실제 등록은 인증·DB 연동 후 inquiries 테이블에 저장 */
export function InquiryButton({ productName }: { productName: string }) {
  const [open, setOpen] = useState(false);
  const showToast = useUI((s) => s.showToast);
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>상품 문의하기</Button>
      <Modal open={open} onOpenChange={setOpen} title="상품 문의">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setOpen(false);
            showToast("개발용: 문의가 접수된 것처럼 표시됩니다 (저장되지 않음).");
          }}
        >
          <p className="text-sm text-charcoal">{productName}</p>
          <Field label="문의 유형" required>
            <Select required defaultValue="">
              <option value="" disabled>선택해 주세요</option>
              <option>사이즈</option><option>재입고</option><option>배송</option><option>상품 상세</option><option>기타</option>
            </Select>
          </Field>
          <Field label="제목" required><Input required maxLength={60} /></Field>
          <Field label="내용" required><Textarea required maxLength={1000} /></Field>
          <Checkbox label="비밀글로 작성" defaultChecked />
          <DevNotice>회원 인증과 데이터베이스가 연동되면 실제로 등록됩니다.</DevNotice>
          <Button type="submit" block>등록하기</Button>
        </form>
      </Modal>
    </>
  );
}
