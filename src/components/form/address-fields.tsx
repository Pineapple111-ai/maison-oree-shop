"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/**
 * 카카오(다음) 우편번호 서비스 — API 키 없이 무료로 쓰는 공식 주소검색.
 * 2026-10 부터 공식 스크립트 주소가 daumcdn.net → kakaocdn.net 으로 바뀌었습니다.
 */
const POSTCODE_SRC = "https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";

type PostcodeData = {
  zonecode: string;
  roadAddress: string;
  jibunAddress: string;
  autoJibunAddress?: string;
  userSelectedType: "R" | "J";
  bname: string;
  buildingName: string;
  apartment: "Y" | "N";
};

type PostcodeCtor = new (opts: {
  oncomplete: (data: PostcodeData) => void;
  onclose?: (state: string) => void;
  width?: string;
  height?: string;
}) => { embed: (el: HTMLElement, opts?: { autoClose?: boolean }) => void };

declare global {
  interface Window {
    daum?: { Postcode?: PostcodeCtor };
    kakao?: { Postcode?: PostcodeCtor };
  }
}

let loader: Promise<PostcodeCtor> | null = null;

function getCtor(): PostcodeCtor | undefined {
  return window.kakao?.Postcode ?? window.daum?.Postcode;
}

function loadPostcode(): Promise<PostcodeCtor> {
  const ready = getCtor();
  if (ready) return Promise.resolve(ready);
  if (loader) return loader;
  loader = new Promise<PostcodeCtor>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = POSTCODE_SRC;
    s.async = true;
    s.onload = () => {
      const c = getCtor();
      if (c) resolve(c);
      else reject(new Error("postcode not available"));
    };
    s.onerror = () => reject(new Error("postcode load failed"));
    document.head.appendChild(s);
  }).catch((e) => {
    loader = null; // 다음에 다시 시도할 수 있게
    throw e;
  });
  return loader;
}

/** 도로명 주소 + (동, 건물명) 형태로 정리 — 택배 기사님이 찾기 쉬운 표준 표기 */
function toAddress(d: PostcodeData) {
  if (d.userSelectedType === "J") return d.jibunAddress || d.autoJibunAddress || d.roadAddress;
  const extra: string[] = [];
  if (d.bname && /[동로가]$/.test(d.bname)) extra.push(d.bname);
  if (d.buildingName && d.apartment === "Y") extra.push(d.buildingName);
  return extra.length ? `${d.roadAddress} (${extra.join(", ")})` : d.roadAddress;
}

export type AddressValue = { zipcode: string; address1: string; address2: string };

/**
 * 우편번호·주소·상세주소 입력칸 묶음.
 * 우편번호/주소는 [주소 검색]으로 자동 입력되고, 상세 주소만 손님이 적습니다.
 * name 을 주면 일반 <form> 제출에도 그대로 실려 갑니다.
 */
export function AddressFields({
  value,
  onChange,
  names,
  required = true,
  detailClassName = "md:col-span-2",
  addressClassName,
}: {
  value: AddressValue;
  onChange: (next: AddressValue) => void;
  names?: { zipcode: string; address1: string; address2: string };
  required?: boolean;
  detailClassName?: string;
  addressClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const detailRef = useRef<HTMLInputElement>(null);

  const pick = useCallback(
    (d: PostcodeData) => {
      onChange({ zipcode: d.zonecode, address1: toAddress(d), address2: "" });
      setOpen(false);
      setTimeout(() => detailRef.current?.focus(), 50);
    },
    [onChange],
  );

  const openSearch = () => {
    if (failed) return;
    setOpen(true);
  };

  return (
    <>
      <Field label="우편번호" required={required}>
        <div className="flex gap-2">
          <Input
            name={names?.zipcode}
            required={required}
            readOnly={!failed}
            inputMode="numeric"
            maxLength={5}
            placeholder={failed ? "우편번호" : "주소 검색을 눌러주세요"}
            value={value.zipcode}
            onClick={openSearch}
            onChange={(e) => onChange({ ...value, zipcode: e.target.value.replace(/\D/g, "") })}
            className={cn(!failed && "cursor-pointer bg-ivory/40")}
          />
          <Button type="button" variant="outline" className="h-11 shrink-0 px-4" onClick={(e) => { e.preventDefault(); openSearch(); }} disabled={failed}>
            <Search /> 주소 검색
          </Button>
        </div>
      </Field>
      <Field label="주소" required={required} className={addressClassName}>
        <Input
          name={names?.address1}
          required={required}
          readOnly={!failed}
          maxLength={120}
          value={value.address1}
          onClick={openSearch}
          onChange={(e) => onChange({ ...value, address1: e.target.value })}
          className={cn(!failed && "cursor-pointer bg-ivory/40")}
        />
      </Field>
      <Field label="상세 주소" className={detailClassName} hint={failed ? "주소 검색을 불러오지 못했어요. 주소를 직접 입력해 주세요." : undefined}>
        <Input
          ref={detailRef}
          name={names?.address2}
          maxLength={120}
          placeholder="동·호수 등 나머지 주소"
          value={value.address2}
          onChange={(e) => onChange({ ...value, address2: e.target.value })}
        />
      </Field>
      {open && <PostcodeLayer onPick={pick} onClose={() => setOpen(false)} onFail={() => { setOpen(false); setFailed(true); }} />}
    </>
  );
}

function PostcodeLayer({ onPick, onClose, onFail }: { onPick: (d: PostcodeData) => void; onClose: () => void; onFail: () => void }) {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    loadPostcode()
      .then((Postcode) => {
        if (!alive || !boxRef.current) return;
        new Postcode({ oncomplete: onPick, width: "100%", height: "100%" }).embed(boxRef.current, { autoClose: true });
      })
      .catch(() => alive && onFail());
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      alive = false;
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 md:items-center" onClick={onClose} role="dialog" aria-modal="true" aria-label="주소 검색">
      <div className="flex h-[85dvh] w-full flex-col bg-white md:h-[560px] md:max-w-[480px]" onClick={(e) => e.stopPropagation()}>
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-line px-4">
          <span className="text-[15px] font-semibold">주소 검색</span>
          <button type="button" onClick={onClose} aria-label="닫기" className="-mr-2 p-2"><X className="size-5" /></button>
        </div>
        <div ref={boxRef} className="min-h-0 flex-1" />
      </div>
    </div>
  );
}
