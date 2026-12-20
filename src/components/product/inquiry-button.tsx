"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { createProductInquiry } from "@/lib/inquiry/actions";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/sheet";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { useSignedIn } from "@/hooks/use-signed-in";
import { useUI } from "@/stores/ui";

/** 상품 문의 작성 (회원만) */
export function InquiryButton({ productId, productName }: { productId: string; productName: string }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const signedIn = useSignedIn();
  const pathname = usePathname();
  const showToast = useUI((s) => s.showToast);
  if (!signedIn) return <Button asChild variant="outline" size="sm"><Link href={`/login?next=${encodeURIComponent(pathname)}`}>로그인 후 문의하기</Link></Button>;
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>상품 문의하기</Button>
      <Modal open={open} onOpenChange={setOpen} title="상품 문의">
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            const f = new FormData(e.currentTarget);
            const g = (k: string) => String(f.get(k) ?? "");
            start(async () => {
              const r = await createProductInquiry({ productId, category: g("category"), title: g("title"), body: g("body"), isSecret: f.get("secret") === "on" });
              if (!r.ok) return setError(r.message);
              setOpen(false);
              showToast(r.message);
            });
          }}
        >
          <p className="text-sm text-charcoal">{productName}</p>
          <Field label="문의 유형" required>
            <Select name="category" required defaultValue="">
              <option value="" disabled>선택해 주세요</option>
              <option>사이즈</option><option>재입고</option><option>배송</option><option>상품 상세</option><option>기타</option>
            </Select>
          </Field>
          <Field label="제목" required><Input name="title" required maxLength={60} /></Field>
          <Field label="내용" required><Textarea name="body" required maxLength={1000} /></Field>
          <Checkbox name="secret" label="비밀글로 작성" defaultChecked />
          {error && <p role="alert" className="text-[13px] text-sale">{error}</p>}
          <Button type="submit" block disabled={pending}>{pending ? "등록 중…" : "등록하기"}</Button>
        </form>
      </Modal>
    </>
  );
}
