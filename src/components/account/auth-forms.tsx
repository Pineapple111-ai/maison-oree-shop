"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { resetPasswordAction, signInAction, signUpAction, updatePasswordAction, type AuthResult } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, Input } from "@/components/ui/input";
import { formatPhone } from "@/lib/format";

function ResultMessage({ r }: { r: AuthResult | null }) {
  if (!r) return null;
  return r.ok ? <Notice>{r.message}</Notice> : <p role="alert" className="text-[13px] text-sale">{r.error}</p>;
}

export function Notice({ children }: { children: React.ReactNode }) {
  return <p role="status" className="bg-ivory px-4 py-3 text-[13px] leading-relaxed text-charcoal">{children}</p>;
}

export function LoginForm({ next }: { next?: string }) {
  const [r, setR] = useState<AuthResult | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        start(async () => setR(await signInAction({ email: String(f.get("email")), password: String(f.get("password")), next })));
      }}
    >
      <Field label="이메일"><Input name="email" type="email" required autoComplete="email" /></Field>
      <Field label="비밀번호"><Input name="password" type="password" required autoComplete="current-password" /></Field>
      <div className="flex items-center justify-end text-[13px]">
        <Link href="/find-password" className="text-warmgrey underline">비밀번호 찾기</Link>
      </div>
      <ResultMessage r={r} />
      <Button type="submit" size="lg" block disabled={pending}>{pending ? "확인 중…" : "로그인"}</Button>
      <Button asChild variant="outline" size="lg" block><Link href="/signup">회원가입</Link></Button>
      <Button asChild variant="link" block><Link href="/order-lookup">비회원 주문조회</Link></Button>
    </form>
  );
}

export function SignupForm() {
  const [r, setR] = useState<AuthResult | null>(null);
  const [pending, start] = useTransition();
  const [phone, setPhone] = useState("");
  const [agree, setAgree] = useState({ terms: false, privacy: false, marketing: false });
  const all = agree.terms && agree.privacy && agree.marketing;
  if (r?.ok) return <div className="space-y-4"><Notice>{r.message}</Notice><Button asChild variant="outline" size="lg" block><Link href="/login">로그인 화면으로</Link></Button></div>;
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        if (f.get("password") !== f.get("password2")) return setR({ ok: false, error: "비밀번호가 일치하지 않습니다." });
        start(async () =>
          setR(await signUpAction({ email: String(f.get("email")), password: String(f.get("password")), name: String(f.get("name")), phone, agreeTerms: agree.terms, agreePrivacy: agree.privacy, agreeMarketing: agree.marketing })),
        );
      }}
    >
      <Field label="이메일" required><Input name="email" type="email" required autoComplete="email" /></Field>
      <Field label="비밀번호" required hint="8자 이상, 영문·숫자 조합 권장"><Input name="password" type="password" required minLength={8} autoComplete="new-password" /></Field>
      <Field label="비밀번호 확인" required><Input name="password2" type="password" required minLength={8} autoComplete="new-password" /></Field>
      <Field label="이름" required><Input name="name" required autoComplete="name" /></Field>
      <Field label="휴대폰" required><Input inputMode="numeric" placeholder="010-0000-0000" value={phone} onChange={(e) => setPhone(formatPhone(e.target.value))} required autoComplete="tel" /></Field>
      <div className="space-y-3 border border-line p-4">
        <Checkbox checked={all} onChange={(e) => setAgree({ terms: e.target.checked, privacy: e.target.checked, marketing: e.target.checked })} label={<span className="font-medium">전체 동의</span>} />
        <hr className="border-line" />
        <div className="flex items-center justify-between">
          <Checkbox checked={agree.terms} onChange={(e) => setAgree({ ...agree, terms: e.target.checked })} label={<span className="text-[13px]">[필수] 이용약관 동의</span>} />
          <Link href="/terms" target="_blank" className="text-xs text-warmgrey underline">보기</Link>
        </div>
        <div className="flex items-center justify-between">
          <Checkbox checked={agree.privacy} onChange={(e) => setAgree({ ...agree, privacy: e.target.checked })} label={<span className="text-[13px]">[필수] 개인정보 수집·이용 동의</span>} />
          <Link href="/privacy" target="_blank" className="text-xs text-warmgrey underline">보기</Link>
        </div>
        <Checkbox checked={agree.marketing} onChange={(e) => setAgree({ ...agree, marketing: e.target.checked })} label={<span className="text-[13px]">[선택] 마케팅 정보 수신 동의</span>} />
      </div>
      <ResultMessage r={r} />
      <Button type="submit" size="lg" block disabled={pending}>{pending ? "처리 중…" : "가입하기"}</Button>
    </form>
  );
}

export function FindPasswordForm() {
  const [r, setR] = useState<AuthResult | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        start(async () => setR(await resetPasswordAction({ email: String(f.get("email")) })));
      }}
    >
      <p className="text-sm text-charcoal">가입하신 이메일로 비밀번호 재설정 링크를 보내드립니다.</p>
      <Field label="이메일"><Input name="email" type="email" required /></Field>
      <ResultMessage r={r} />
      <Button type="submit" size="lg" block disabled={pending}>재설정 메일 받기</Button>
    </form>
  );
}

export function ResetPasswordForm() {
  const [r, setR] = useState<AuthResult | null>(null);
  const [pending, start] = useTransition();
  if (r?.ok) return <div className="space-y-4"><Notice>{r.message}</Notice><Button asChild size="lg" block><Link href="/mypage">마이페이지로</Link></Button></div>;
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        if (f.get("password") !== f.get("password2")) return setR({ ok: false, error: "비밀번호가 일치하지 않습니다." });
        start(async () => setR(await updatePasswordAction({ password: String(f.get("password")) })));
      }}
    >
      <Field label="새 비밀번호" required hint="8자 이상"><Input name="password" type="password" required minLength={8} autoComplete="new-password" /></Field>
      <Field label="새 비밀번호 확인" required><Input name="password2" type="password" required minLength={8} autoComplete="new-password" /></Field>
      <ResultMessage r={r} />
      <Button type="submit" size="lg" block disabled={pending}>{pending ? "변경 중…" : "비밀번호 변경"}</Button>
    </form>
  );
}
