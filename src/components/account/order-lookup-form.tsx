"use client";

import { useState, useTransition } from "react";
import { lookupOrderAction } from "@/app/order-lookup/actions";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { formatPhone } from "@/lib/format";

export function OrderLookupForm() {
  const [no, setNo] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => {
          const r = await lookupOrderAction({ orderNo: no, phone });
          if (r?.error) setError(r.error);
        });
      }}
    >
      <Field label="주문번호" hint="주문 완료 화면에 표시된 번호 (예: 261220-7K3MQX2A)"><Input required value={no} onChange={(e) => setNo(e.target.value)} autoCapitalize="characters" /></Field>
      <Field label="주문자 휴대폰"><Input required inputMode="numeric" placeholder="010-0000-0000" value={phone} onChange={(e) => setPhone(formatPhone(e.target.value))} /></Field>
      {error && <p role="alert" className="text-[13px] text-sale">{error}</p>}
      <Button type="submit" size="lg" block disabled={pending}>{pending ? "조회 중…" : "조회하기"}</Button>
    </form>
  );
}
