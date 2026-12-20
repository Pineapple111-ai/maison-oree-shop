"use client";

import { useActionState, useState } from "react";
import type { User } from "@/types/models";
import { addAddressAction, updateProfileAction, type MyResult } from "@/app/mypage/actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, Input } from "@/components/ui/input";
import { AddressFields, type AddressValue } from "@/components/form/address-fields";
import { formatPhone } from "@/lib/format";

function Result({ r }: { r: MyResult | null }) {
  if (!r) return null;
  return <p role={r.ok ? "status" : "alert"} className={r.ok ? "bg-ivory px-4 py-3 text-[13px]" : "text-[13px] text-sale"}>{r.message}</p>;
}

export function ProfileForm({ user }: { user: User }) {
  const [r, action, pending] = useActionState(updateProfileAction, null);
  const [phone, setPhone] = useState(user.phone);
  return (
    <form action={action} className="max-w-md space-y-4">
      <Field label="이메일"><Input defaultValue={user.email} disabled /></Field>
      <Field label="이름" required><Input name="name" defaultValue={user.name} required autoComplete="name" /></Field>
      <Field label="휴대폰" required><Input name="phone" value={phone} onChange={(e) => setPhone(formatPhone(e.target.value))} inputMode="numeric" placeholder="010-0000-0000" required autoComplete="tel" /></Field>
      <Field label="새 비밀번호" hint="바꿀 때만 입력 (8자 이상)"><Input name="password" type="password" minLength={8} autoComplete="new-password" /></Field>
      <Checkbox name="marketing" defaultChecked={user.marketing_opt_in} label={<span className="text-[13px]">[선택] 마케팅 정보 수신 동의</span>} />
      <Result r={r} />
      <Button type="submit" block disabled={pending}>{pending ? "저장 중…" : "저장"}</Button>
    </form>
  );
}

export function AddressForm() {
  const [open, setOpen] = useState(false);
  const [addr, setAddr] = useState<AddressValue>({ zipcode: "", address1: "", address2: "" });
  const [r, action, pending] = useActionState(async (prev: MyResult | null, f: FormData) => {
    const res = await addAddressAction(prev, f);
    if (res.ok) { setOpen(false); setAddr({ zipcode: "", address1: "", address2: "" }); }
    return res;
  }, null);
  const [phone, setPhone] = useState("");
  if (!open) return (
    <div className="space-y-3">
      {r?.ok && <Result r={r} />}
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>배송지 추가</Button>
    </div>
  );
  return (
    <form action={action} className="space-y-4 border border-line p-5">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="배송지 이름" hint="예: 집, 회사"><Input name="label" maxLength={20} /></Field>
        <Field label="받는 분" required><Input name="recipient" required maxLength={30} /></Field>
        <Field label="휴대폰" required><Input name="phone" value={phone} onChange={(e) => setPhone(formatPhone(e.target.value))} inputMode="numeric" placeholder="010-0000-0000" required /></Field>
        <AddressFields value={addr} onChange={setAddr} names={{ zipcode: "zipcode", address1: "address1", address2: "address2" }} addressClassName="md:col-span-2" />
      </div>
      <Checkbox name="is_default" label={<span className="text-[13px]">기본 배송지로 설정</span>} />
      <Result r={r} />
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>{pending ? "저장 중…" : "저장"}</Button>
        <Button type="button" variant="outline" onClick={() => setOpen(false)}>취소</Button>
      </div>
    </form>
  );
}
