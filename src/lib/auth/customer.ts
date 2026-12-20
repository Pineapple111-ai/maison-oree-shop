import "server-only";
import { cache } from "react";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import type { User } from "@/types/models";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isSupabaseDataReady } from "@/lib/supabase/admin";
import { isSupabaseAuthReady } from "@/lib/supabase/env";

/** 로그인한 Supabase Auth 사용자 (요청당 1회 확인) */
export const getAuthUser = cache(async () => {
  await connection();
  if (!isSupabaseAuthReady) return null;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user ?? null;
});

/** 로그인한 쇼핑몰 회원 정보. 비로그인이면 null */
export const getCustomer = cache(async (): Promise<User | null> => {
  const user = await getAuthUser();
  if (!user || !isSupabaseDataReady) return null;
  const { data: p } = await createAdminClient().from("customer_profiles").select("*").eq("auth_user_id", user.id).maybeSingle();
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  return {
    id: user.id,
    email: user.email ?? "",
    name: (p?.name as string) || String(meta.name ?? ""),
    phone: (p?.phone as string) || String(meta.phone ?? ""),
    grade: "basic",
    points: 0,
    marketing_opt_in: Boolean(p?.marketing_opt_in),
    created_at: (p?.created_at as string) ?? user.created_at,
  };
});

/* ───────── 비회원 주문 열람 권한 (서명된 쿠키) ─────────
   주문 직후·비회원 주문조회(주문번호+휴대폰 확인) 후에만 해당 주문을 볼 수 있습니다. */
const ORDER_COOKIE = "mo_order_access";
const MAX_ORDERS = 5;

const DEV_SECRET = randomBytes(32).toString("hex"); // 개발(Mock) 환경용

function sign(orderNo: string): string {
  const secret = process.env.SUPABASE_SECRET_KEY || DEV_SECRET;
  return createHmac("sha256", secret).update(`order:${orderNo}`).digest("base64url").slice(0, 32);
}

function parse(raw: string | undefined): string[] {
  return (raw ?? "").split(",").filter(Boolean);
}

export async function grantOrderAccess(orderNo: string) {
  const store = await cookies();
  const tokens = parse(store.get(ORDER_COOKIE)?.value).filter((t) => !t.startsWith(`${orderNo}.`));
  const next = [`${orderNo}.${sign(orderNo)}`, ...tokens].slice(0, MAX_ORDERS);
  store.set(ORDER_COOKIE, next.join(","), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 });
}

export async function hasOrderAccess(orderNo: string): Promise<boolean> {
  const store = await cookies();
  const expected = Buffer.from(sign(orderNo));
  return parse(store.get(ORDER_COOKIE)?.value).some((t) => {
    const [no, sig] = t.split(".");
    if (no !== orderNo || !sig) return false;
    const got = Buffer.from(sig);
    return got.length === expected.length && timingSafeEqual(got, expected);
  });
}

/** 다음 이동 경로 검증 (외부 주소로의 이동 차단) */
export function safeNext(next: unknown, fallback = "/mypage"): string {
  const v = typeof next === "string" ? next : "";
  return v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\") ? v : fallback;
}
